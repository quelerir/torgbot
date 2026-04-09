import React from 'react'

export default function Portfolio({ positions }) {
  if (!positions || positions.length === 0) {
    return (
      <div className='card'>
        <div className='card-header'>💼 Портфель</div>
        <p className='text-gray-400 text-center py-4'>Позиций нет</p>
      </div>
    )
  }

  return (
    <div className='card'>
      <div className='card-header'>💼 Портфель ({positions.length})</div>
      
      <div className='space-y-2 max-h-64 overflow-y-auto'>
        {positions.map(pos => (
          <div key={pos.id} className='bg-gray-800 p-3 rounded flex justify-between items-center'>
            <div>
              <p className='font-semibold'>{pos.ticker}</p>
              <p className='text-xs text-gray-400'>{pos.quantity} шт.</p>
            </div>
            <div className='text-right'>
              <p className='font-semibold'>${pos.current_price?.toFixed(2) || '0.00'}</p>
              <p className='text-xs text-gray-400'>Σ ${(pos.quantity * (pos.current_price || 0)).toFixed(2)}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
