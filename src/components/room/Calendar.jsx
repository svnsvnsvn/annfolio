import Box from './Box'

const names = [['日', 'Sunday', 'sun'], ['月', 'Monday'], ['火', 'Tuesday'], ['水', 'Wednesday'], ['木', 'Thursday'], ['金', 'Friday'], ['土', 'Saturday', 'sat']]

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
    <Box title={`${y}年 ${m + 1}月`} says={now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })} cloth="stars">
      <table className="cal" style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>{names.map(([kanji, day, look]) => <th key={day} scope="col" className={look} aria-label={day}>{kanji}</th>)}</tr>
        </thead>
        <tbody>
          {weeks.map((wk, i) => (
            <tr key={i}>{wk.map((d, j) => <td key={j} aria-current={d === now.getDate() ? 'date' : undefined}><span style={d === now.getDate() ? todayStyle : undefined}>{d}</span></td>)}</tr>
          ))}
        </tbody>
      </table>
    </Box>
  )
}

export default Calendar
