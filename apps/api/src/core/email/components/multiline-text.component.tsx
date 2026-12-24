import { Fragment } from 'react'

interface MultilineTextProps {
  children: string
}

function MultilineText({ children }: MultilineTextProps) {
  return children.split(/\r?\n/).map((line, index) => (
    <Fragment key={index}>
      {index > 0 && <br />}
      {line}
    </Fragment>
  ))
}

export { MultilineText }
