import PixelGif from './PixelGif'

// a gif that sits on the top edge of whatever box is inside
function Peek({ name, width, height, children }) {
  return (
    <div className="peek">
      <PixelGif name={name} alt="" width={width} height={height} />
      {children}
    </div>
  )
}

export default Peek
