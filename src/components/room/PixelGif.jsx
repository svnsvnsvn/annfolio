// a little gif that holds still for people who turn motion off
function PixelGif({ name, ...props }) {
  return (
    <picture>
      <source media="(prefers-reduced-motion: reduce)" srcSet={`/img/pixels/${name}.png`} />
      <img src={`/img/pixels/${name}.gif`} {...props} />
    </picture>
  )
}

export default PixelGif
