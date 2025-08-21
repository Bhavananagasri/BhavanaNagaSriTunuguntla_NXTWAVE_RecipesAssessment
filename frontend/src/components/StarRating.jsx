import React from 'react'

export default function StarRating({ value }) {
  const rating = typeof value === 'number' ? value : 0
  const full = Math.floor(rating)
  const half = rating - full >= 0.5
  const stars = []
  for (let i=0;i<5;i++) {
    if (i < full) stars.push('★')
    else if (i === full && half) stars.push('☆') // simple half look
    else stars.push('☆')
  }
  return <span className="rating" title={String(value ?? '')}>
    {stars.map((s,i) => <span key={i} className="star">{s}</span>)}
    {value == null ? <span style={{marginLeft:6, color:'#777'}}>N/A</span> : <span style={{marginLeft:6}}>{value.toFixed(1)}</span>}
  </span>
}
