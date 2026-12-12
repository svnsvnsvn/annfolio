import Box from './Box'

// This month's calendar, with today circled in butter yellow
function Calendar() {
  const now = new Date()
  const y = now.getFullYear()
  const m = now.getMonth()
  const first = new Date(y, m, 1).getDay()
  const days = new Date(y, m + 1, 0).getDate()
  const cells = [...Array(first).fill(''), ...Array.from({ length: days }, (_, i) => i + 1)]
  while (cells.length % 7) cells.push('')
  const weeks = []
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7))
  const todayStyle = { display: 'inline-block', width: 15, height: 15, lineHeight: '15px', borderRadius: '50%', background: '#F2D46B', color: '#4A3340', fontWeight: 'bold' }

  return (
    <Box title={`${y}年 ${m + 1}月`}>
      <table className="cal" style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr><th style={{ color: '#E795AB' }}>日</th><th>月</th><th>火</th><th>水</th><th>木</th><th>金</th><th style={{ color: '#A9C4E4' }}>土</th></tr>
        </thead>
        <tbody>
          {weeks.map((wk, i) => (
            <tr key={i}>{wk.map((d, j) => <td key={j}><span style={d === now.getDate() ? todayStyle : undefined}>{d}</span></td>)}</tr>
          ))}
        </tbody>
      </table>
    </Box>
  )
}

export default Calendar
