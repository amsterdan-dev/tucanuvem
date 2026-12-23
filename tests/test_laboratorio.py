"""Regras de recuperação sem daemon Docker, sem alterar a pasta do usuário."""
import fcntl
import json
import os
import tempfile
import unittest
from contextlib import redirect_stderr, redirect_stdout
from io import StringIO
from pathlib import Path
from unittest.mock import patch

from scripts import laboratorio as lab


class Laboratorio(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.name = "tclab-" + "a" * 32
        self.record = self.root / self.name
        self.record.touch()
        os.utime(self.record, (0, 0))
        self.now = 10 * lab.DAY
        self.enterContext(redirect_stdout(StringIO()))
        self.enterContext(redirect_stderr(StringIO()))
        self.enterContext(patch.object(lab, "ROOT", self.root))
        self.cli = self.enterContext(patch.object(lab, "docker", return_value=""))

    def run_cleanup(self, resources, **kwargs):
        with patch.object(lab, "candidates", side_effect=lambda kind, _: resources.get(kind, [])):
            lab.cleanup(self.record, now=self.now, **kwargs)

    def test_sem_registro_ou_com_registro_recente(self):
        lab.cleanup(self.root / "pessoal", immediate=True, apply=True)
        lab.cleanup(self.root / ("tclab-" + "0" * 32), immediate=True, apply=True)
        link = self.root / ("tclab-" + "1" * 32)
        link.symlink_to(self.record)
        lab.cleanup(link, immediate=True, apply=True)
        lab.cleanup(self.record, now=2 * lab.DAY - 1, apply=True)
        self.cli.assert_not_called()

    def test_volume_exige_projeto_nome_e_driver_locais(self):
        volume = self.name + "_db"
        labels = {lab.PROJECT: self.name, "com.docker.compose.volume": "db"}
        for target, tags, driver, options, allowed in [
            (volume, labels, "local", {}, True),
            (volume, labels, "local", {"type": "none"}, False),
            (volume, labels, "nfs", None, False),
            (volume, {}, "local", {}, False),
            (volume, {**labels, lab.MARK: "outro"}, "local", None, False),
            ("outro_db", labels, "local", {}, False),
        ]:
            with self.subTest(target=target, labels=tags, driver=driver, options=options):
                self.cli.side_effect = [target, json.dumps([tags, "data", driver, options])]
                self.assertEqual(bool(list(lab.candidates("volume", self.name))), allowed)

    def test_preserva_em_uso_e_recentes(self):
        self.cli.return_value = "referencia"
        old, new = "1970-01-02T00:00:00Z", "1970-01-11T00:00:00Z"
        self.run_cleanup({
            "container": [("id", old, [{"Running": True, "StartedAt": new}])],
            "volume": [("ocupado", old, []), ("novo", new, [])],
            "network": [("rede", old, ["rede", {"id": {}}])],
            "image": [("tag", old, [["v1"], []]), ("digest", old, [[], ["hash"]]),
                      ("usada", old, [[], []]), ("seis-dias", "1970-01-05T00:00:00Z", [[], []])],
        }, apply=True)
        self.assertTrue(self.record.exists())
        self.assertEqual([c.args[1] for c in self.cli.call_args_list], ["ls", "ls"])

    def test_simulacao_e_prazos_exatos(self):
        resources = {
            "volume": [("temporario", "1970-01-09T00:00:00Z", [])],
            "image": [("img", "1970-01-04T00:00:00Z", [[], []])],
        }
        self.cli.side_effect = lambda *a: "img" if "dangling=true" in a else ""
        self.run_cleanup(resources)
        self.assertTrue(self.record.exists())
        self.assertFalse(any("rm" in c.args for c in self.cli.call_args_list))
        self.run_cleanup(resources, apply=True)
        self.assertFalse(self.record.exists())
        self.cli.assert_any_call("volume", "rm", "temporario")
        self.cli.assert_any_call("image", "rm", "--no-prune", "img")

    def test_erro_na_limpeza_preserva_registro(self):
        self.cli.side_effect = OSError("Docker indisponível")
        with self.assertRaises(OSError):
            self.run_cleanup({"volume": [("teste", "", [])]}, immediate=True, apply=True)
        self.assertTrue(self.record.is_file())

    def test_imagem_sem_tag_exige_listagem_completa_e_rotulo_conferido(self):
        self.cli.side_effect = ["", "id", json.dumps([{lab.MARK: "outro"}, "data", [], []])]
        self.assertEqual(list(lab.candidates("image", self.name)), [])
        self.cli.assert_any_call("image", "ls", "-q", "--no-trunc", "-a", "--filter",
                                 "label=" + lab.MARK + "=" + self.name)

    def test_falha_do_processo_mantem_codigo_e_libera_o_laboratorio(self):
        with (self.root / "trava").open("a") as lock, patch.object(lab, "builder"), \
                patch.object(lab.signal, "signal"), patch.object(lab.subprocess, "Popen") as child:
            child.return_value.wait.return_value = 7
            self.assertEqual(lab.execute(["teste"], lock), 7)
        env = child.call_args.kwargs["env"]
        self.assertEqual(env["BUILDX_BUILDER"], lab.BUILDER)
        self.assertEqual(env["COMPOSE_PROJECT_NAME"], env["TUCANUVEM_LAB_ID"])
        self.assertFalse((self.root / env["TUCANUVEM_LAB_ID"]).exists())
        self.assertTrue(self.record.is_file())

    def test_nao_disputa_com_uma_validacao(self):
        with (self.root / "trava").open("a") as lock, patch.object(lab, "local"):
            fcntl.flock(lock, fcntl.LOCK_SH)
            self.assertEqual(lab.main(["--aplicar"]), 0)
        self.cli.assert_not_called()

    def test_recusa_outro_docker_ou_builder(self):
        with patch.dict(os.environ, DOCKER_HOST="tcp://outro"):
            with self.assertRaises(RuntimeError):
                lab.local()
        self.cli.return_value = "Driver: docker"
        with patch.object(lab, "local"), self.assertRaises(RuntimeError):
            lab.main(["--aplicar"])
        self.cli.assert_called_once_with("buildx", "inspect", lab.BUILDER)

    def test_cache_somente_no_builder_exclusivo(self):
        self.record.unlink()
        with patch.object(lab, "local"), patch.object(lab, "builder", return_value="running"):
            lab.main([])
            lab.main(["--aplicar"])
        self.cli.assert_called_once_with("buildx", "prune", "--builder", lab.BUILDER, "--force",
                                         "--max-used-space", "30GB")

    def test_devolve_builder_ao_estado_parado_mesmo_em_falha(self):
        self.cli.side_effect = ["", OSError("cache indisponível"), ""]
        with self.assertRaises(OSError):
            lab.trim_cache("stopped")
        self.assertEqual(self.cli.call_args_list[0].args, ("buildx", "inspect", "--bootstrap", lab.BUILDER))
        self.cli.assert_called_with("buildx", "stop", lab.BUILDER)
