import { useState, useMemo } from 'react'

const ASSETS = [
  { id: 'EUR/USD', label: 'EUR/USD', contractSize: 100000 },
  { id: 'GBP/USD', label: 'GBP/USD', contractSize: 100000 },
  { id: 'US30', label: 'US30', contractSize: 5 },
  { id: 'BTC/USD', label: 'BTC/USD', contractSize: 1 },
  { id: 'ETH/USD', label: 'ETH/USD', contractSize: 1 },
  { id: 'USD/JPY', label: 'USD/JPY', contractSize: 100000 },
  { id: 'GER40', label: 'GER40', contractSize: 25 },
]

function calculateLotSize(deposit, riskPercent, entryPrice, stopLossPrice, contractSize) {
  const priceDiff = Math.abs(entryPrice - stopLossPrice)
  if (priceDiff === 0) return null

  const riskAmount = deposit * (riskPercent / 100)
  const lotSize = riskAmount / (priceDiff * contractSize)

  return {
    lotSize: lotSize.toFixed(4),
    riskAmount: riskAmount.toFixed(2),
    potentialLoss: (lotSize * priceDiff * contractSize).toFixed(2),
    priceDiff: priceDiff.toFixed(4),
  }
}

export default function App() {
  const [form, setForm] = useState({
    asset: 'EUR/USD',
    deposit: '',
    riskPercent: '',
    entryPrice: '',
    stopLossPrice: '',
  })

  const [errors, setErrors] = useState({})
  const [result, setResult] = useState(null)

  const selectedAsset = useMemo(
    () => ASSETS.find((a) => a.id === form.asset),
    [form.asset]
  )

  function validate() {
    const errs = {}
    if (!form.deposit || parseFloat(form.deposit) <= 0)
      errs.deposit = 'Введите корректный депозит'
    if (!form.riskPercent || parseFloat(form.riskPercent) <= 0 || parseFloat(form.riskPercent) > 100)
      errs.riskPercent = 'Введите риск от 0 до 100'
    if (!form.entryPrice || parseFloat(form.entryPrice) <= 0)
      errs.entryPrice = 'Введите цену входа'
    if (!form.stopLossPrice || parseFloat(form.stopLossPrice) <= 0)
      errs.stopLossPrice = 'Введите стоп-лосс'
    if (
      form.entryPrice &&
      form.stopLossPrice &&
      parseFloat(form.entryPrice) === parseFloat(form.stopLossPrice)
    ) {
      errs.stopLossPrice = 'Стоп-лосс не должен равняться цене входа'
    }
    return errs
  }

  function handleChange(e) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
    setResult(null)
  }

  function handleCalculate(e) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }

    const res = calculateLotSize(
      parseFloat(form.deposit),
      parseFloat(form.riskPercent),
      parseFloat(form.entryPrice),
      parseFloat(form.stopLossPrice),
      selectedAsset.contractSize
    )

    if (!res) {
      setErrors({ stopLossPrice: 'Разница цен должна быть больше нуля' })
      return
    }

    setResult(res)
  }

  function handleReset() {
    setForm({
      asset: 'EUR/USD',
      deposit: '',
      riskPercent: '',
      entryPrice: '',
      stopLossPrice: '',
    })
    setErrors({})
    setResult(null)
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Калькулятор лота</h1>
        <p className="subtitle">Расчет размера позиции по риск-менеджменту</p>
      </header>

      <form onSubmit={handleCalculate} className="calculator-form">
        <div className="card">
          <h2 className="card-title">Актив</h2>
          <div className="form-group">
            <label htmlFor="asset">Выберите инструмент</label>
            <select
              id="asset"
              name="asset"
              value={form.asset}
              onChange={handleChange}
              className="select-input"
            >
              {ASSETS.map((asset) => (
                <option key={asset.id} value={asset.id}>
                  {asset.label} (контракт: {asset.contractSize.toLocaleString()})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="card">
          <h2 className="card-title">Параметры сделки</h2>

          <div className="form-group">
            <label htmlFor="deposit">Депозит ($)</label>
            <input
              id="deposit"
              name="deposit"
              type="number"
              inputMode="decimal"
              placeholder="10000"
              value={form.deposit}
              onChange={handleChange}
              className={`text-input ${errors.deposit ? 'input-error' : ''}`}
            />
            {errors.deposit && <span className="error-text">{errors.deposit}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="riskPercent">Риск на сделку (%)</label>
            <input
              id="riskPercent"
              name="riskPercent"
              type="number"
              inputMode="decimal"
              placeholder="2"
              value={form.riskPercent}
              onChange={handleChange}
              className={`text-input ${errors.riskPercent ? 'input-error' : ''}`}
            />
            {errors.riskPercent && <span className="error-text">{errors.riskPercent}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="entryPrice">Цена входа</label>
            <input
              id="entryPrice"
              name="entryPrice"
              type="number"
              inputMode="decimal"
              placeholder="1.1000"
              step="any"
              value={form.entryPrice}
              onChange={handleChange}
              className={`text-input ${errors.entryPrice ? 'input-error' : ''}`}
            />
            {errors.entryPrice && <span className="error-text">{errors.entryPrice}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="stopLossPrice">Цена стоп-лосса</label>
            <input
              id="stopLossPrice"
              name="stopLossPrice"
              type="number"
              inputMode="decimal"
              placeholder="1.0950"
              step="any"
              value={form.stopLossPrice}
              onChange={handleChange}
              className={`text-input ${errors.stopLossPrice ? 'input-error' : ''}`}
            />
            {errors.stopLossPrice && <span className="error-text">{errors.stopLossPrice}</span>}
          </div>
        </div>

        <div className="button-group">
          <button type="submit" className="btn-primary">
            Рассчитать
          </button>
          <button type="button" className="btn-secondary" onClick={handleReset}>
            Сбросить
          </button>
        </div>
      </form>

      {result && (
        <div className="card result-card">
          <h2 className="card-title">Результат расчета</h2>

          <div className="result-item highlight">
            <span className="result-label">Рекомендуемый размер лота</span>
            <span className="result-value">{result.lotSize}</span>
          </div>

          <div className="result-item">
            <span className="result-label">Сумма риска</span>
            <span className="result-value">${result.riskAmount}</span>
          </div>

          <div className="result-item">
            <span className="result-label">Разница цен</span>
            <span className="result-value">{result.priceDiff}</span>
          </div>

          <div className="result-item">
            <span className="result-label">Возможная потеря при стопе</span>
            <span className="result-value loss">${result.potentialLoss}</span>
          </div>

          <div className="result-note">
            Актив: {selectedAsset.label} | Контракт: {selectedAsset.contractSize.toLocaleString()}
          </div>
        </div>
      )}
    </div>
  )
}
