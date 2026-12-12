import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react'
export default function Preview() {
  const { scrollY } = useScroll(),
    rotateX = useTransform(scrollY, [0, 540], [9, 0]),
    scale = useTransform(scrollY, [0, 540], [0.95, 1])
  const reduced = useReducedMotion()
  return (
    <motion.div
      className="preview"
      style={reduced ? {} : { rotateX, scale, transformPerspective: 1300 }}
    >
      <img
        src="/overview.jpg"
        width="1440"
        height="900"
        alt="Orbit dashboard showing today’s tasks, priorities and daily progress"
      />
    </motion.div>
  )
}
