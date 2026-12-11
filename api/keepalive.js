export default async function handler(_req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0')

  const rawUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL
  const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY
  const timestamp = new Date().toISOString()

  if (!rawUrl || !supabaseKey) {
    return res.status(500).json({
      ok: false,
      error: 'Missing Supabase environment variables',
      timestamp,
    })
  }

  const supabaseUrl = rawUrl.replace(/\/+$/, '')
  const endpoint = `${supabaseUrl}/rest/v1/profiles?select=id&limit=1`

  try {
    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        Prefer: 'count=exact',
      },
    })

    const supabaseStatus = response.status

    if (supabaseStatus === 200 || supabaseStatus === 206) {
      return res.status(200).json({
        ok: true,
        supabaseStatus,
        timestamp,
      })
    }

    const details = await response.text().catch(() => '')
    return res.status(502).json({
      ok: false,
      supabaseStatus,
      error: details || `Unexpected Supabase status: ${supabaseStatus}`,
      timestamp,
    })
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Keep-alive request failed',
      timestamp,
    })
  }
}
