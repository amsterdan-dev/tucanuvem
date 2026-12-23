try {
  const response = await fetch(`http://127.0.0.1:${process.env.PORT || 3000}/health/ready`, {
    redirect: 'error', signal: AbortSignal.timeout(4500),
  })
  if (!response.ok || (await response.json()).status !== 'pronto') process.exitCode = 1
} catch {
  process.exitCode = 1
}
