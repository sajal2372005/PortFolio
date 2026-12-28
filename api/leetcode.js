// Vercel serverless function: GET /api/leetcode
const query = `query ($username: String!) {
  matchedUser(username: $username) {
    submitStats: submitStatsGlobal { acSubmissionNum { difficulty count submissions } }
  }
}`;

module.exports = async (req, res) => {
  try {
    const r = await fetch('https://leetcode.com/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Referer: 'https://leetcode.com' },
      body: JSON.stringify({ query, variables: { username: 'sajal2372005' } }),
      signal: AbortSignal.timeout(8000)
    });
    if (!r.ok) throw new Error('LeetCode replied ' + r.status);
    const rows = (await r.json()).data.matchedUser.submitStats.acSubmissionNum;
    const n = d => rows.find(x => x.difficulty === d).count;
    const stats = { total: n('All'), easy: n('Easy'), medium: n('Medium'), hard: n('Hard') };
    console.log('LeetCode stats:', stats);
    res.setHeader('Cache-Control', 's-maxage=21600, stale-while-revalidate=86400');
    res.status(200).json(stats);
  } catch (err) {
    console.error(err.message);
    res.status(502).json({ error: 'LeetCode stats unavailable' });
  }
};
