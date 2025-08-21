import React, { useState } from 'react'

export default function Drawer({ recipe, onClose }) {
  const [expanded, setExpanded] = useState(false)
  const n = recipe.nutrients || {}
  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <div className="drawer" onClick={e => e.stopPropagation()}>
        <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
          <h2>{recipe.title} {recipe.cuisine ? <span style={{fontWeight:'normal', color:'#666'}}>· {recipe.cuisine}</span> : null}</h2>
          <button onClick={onClose}>Close</button>
        </div>

        <div className="section">
          <strong>Description:</strong>
          <div>{recipe.description || '-'}</div>
        </div>

        <div className="section">
          <strong>Total Time:</strong> {recipe.total_time ?? '-'}
          <button onClick={() => setExpanded(x => !x)} style={{marginLeft:8}}>{expanded ? 'Hide' : 'More'}</button>
          {expanded && (
            <div style={{marginTop:6}}>
              <div>Prep Time: {recipe.prep_time ?? '-'}</div>
              <div>Cook Time: {recipe.cook_time ?? '-'}</div>
            </div>
          )}
        </div>

        <div className="section">
          <strong>Nutrition</strong>
          <table style={{width:'100%', borderCollapse:'collapse'}}>
            <thead>
              <tr>
                <th style={{textAlign:'left', borderBottom:'1px solid #eee'}}>Key</th>
                <th style={{textAlign:'left', borderBottom:'1px solid #eee'}}>Value</th>
              </tr>
            </thead>
            <tbody>
              {['calories','carbohydrateContent','cholesterolContent','fiberContent','proteinContent','saturatedFatContent','sodiumContent','sugarContent','fatContent']
                .map(key => (
                  <tr key={key}>
                    <td style={{padding:'6px 0'}}>{key}</td>
                    <td style={{padding:'6px 0'}}>{n?.[key] ?? '-'}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
