import { useState, useEffect } from 'react'
import { marketAPI, cropAPI } from '../services/api'
import useStore from '../store/useStore'

export default function MarketPrices() {
  const [prices, setPrices] = useState([])
  const [crops, setCrops] = useState([])
  const [markets, setMarkets] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ market: '', crop_id: '' })
  const { lang } = useStore()

  useEffect(() => {
    const init = async () => {
      try {
        const [cRes, pRes] = await Promise.all([
          cropAPI.getAll(),
          marketAPI.getPrices(filters)
        ])
        setCrops(cRes.data.crops)
        setPrices(pRes.data.prices)
        setMarkets(pRes.data.markets)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    init()
  }, [filters])

  const t = {
    en: {
      title: "Market Analytics",
      subtitle: "Daily Wholesale & Retail Prices from Dept. of Agricultural Marketing (DAM)",
      filterMarket: "All Markets",
      filterCrop: "All Crops",
      tableCrop: "Crop",
      tableMarket: "Market",
      tableWholesale: "Wholesale (৳)",
      tableRetail: "Retail (৳)",
      tableTrend: "Trend",
      unit: "Per KG"
    },
    bn: {
      title: "বাজার বিশ্লেষণ",
      subtitle: "কৃষি বিপণন অধিদপ্তর থেকে প্রতিদিনের পাইকারি ও খুচরা মূল্য",
      filterMarket: "সব বাজার",
      filterCrop: "সব ফসল",
      tableCrop: "ফসল",
      tableMarket: "বাজার",
      tableWholesale: "পাইকারি (৳)",
      tableRetail: "খুচরা (৳)",
      tableTrend: "প্রবণতা",
      unit: "প্রতি কেজি"
    }
  }[lang]

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 animate-fade">
      <div className="mb-12">
        <h1 className="text-3xl md:text-5xl font-black text-gray-900 mb-4">{t.title}</h1>
        <p className="text-primary-600 font-bold uppercase tracking-widest text-[10px] md:text-xs max-w-2xl">{t.subtitle}</p>
        <div className="w-24 h-2 bg-amber-400 mt-6 rounded-full"></div>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <select 
          className="input !w-auto min-w-[200px] font-bold"
          value={filters.market}
          onChange={(e) => setFilters({...filters, market: e.target.value})}
        >
          <option value="">{t.filterMarket}</option>
          {markets.map(m => <option key={m} value={m}>{m}</option>)}
        </select>
        <select 
          className="input !w-auto min-w-[200px] font-bold"
          value={filters.crop_id}
          onChange={(e) => setFilters({...filters, crop_id: e.target.value})}
        >
          <option value="">{t.filterCrop}</option>
          {crops.map(c => <option key={c.ID} value={c.ID}>{c.name}</option>)}
        </select>
      </div>

      <div className="card !p-0 overflow-hidden shadow-lift border border-gray-100">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-primary-900 text-white text-[10px] font-black uppercase tracking-widest">
              <tr>
                <th className="px-8 py-5">{t.tableCrop}</th>
                <th className="px-6 py-5">{t.tableMarket}</th>
                <th className="px-6 py-5 text-right">{t.tableWholesale}</th>
                <th className="px-6 py-5 text-right">{t.tableRetail}</th>
                <th className="px-6 py-5 text-center">{t.tableTrend}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? [1,2,3,4,5].map(i => (
                <tr key={i} className="animate-pulse">
                   <td className="px-8 py-6"><div className="h-5 bg-gray-100 rounded"></div></td>
                   <td><div className="h-5 px-6 py-6 bg-gray-50 rounded mx-4"></div></td>
                   <td><div className="h-5 px-6 py-6 bg-gray-100 rounded mx-4"></div></td>
                   <td><div className="h-5 px-6 py-6 bg-gray-50 rounded mx-4"></div></td>
                   <td><div className="h-5 px-6 py-6 bg-gray-100 rounded mx-4"></div></td>
                </tr>
              )) : prices.map((p, i) => (
                <tr key={i} className="hover:bg-primary-50 transition border-l-4 border-transparent hover:border-primary-600">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-4">
                      <span className="text-2xl">{p.crop?.emoji || '🌾'}</span>
                      <div>
                        <p className="font-extrabold text-gray-900">{lang === 'en' ? p.crop?.name?.split(' (')[0] : p.crop?.name?.split('(')[1].replace(')', '')}</p>
                        <p className="text-[10px] font-black text-primary-600 uppercase italic leading-none mt-1">{t.unit}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <span className="text-sm font-bold text-gray-600">{p.market_name}</span>
                  </td>
                  <td className="px-6 py-5 text-right">
                    <span className="text-lg font-black text-gray-900">৳{p.wholesale.toFixed(1)}</span>
                  </td>
                  <td className="px-6 py-5 text-right">
                    <span className="text-lg font-black text-primary-800">৳{p.retail.toFixed(1)}</span>
                  </td>
                  <td className="px-6 py-5 text-center">
                    <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-black text-xs ${p.trend === 'up' ? 'bg-red-50 text-red-600' : p.trend === 'down' ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-500'}`}>
                      <span>{p.trend === 'up' ? '↑' : p.trend === 'down' ? '↓' : '•'}</span>
                      <span className="uppercase">{p.trend === 'stable' ? 'Stable' : `${Math.abs(p.change_amt)}%`}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!loading && prices.length === 0 && (
          <div className="p-20 text-center space-y-4">
             <span className="text-6xl grayscale opacity-20">🧊</span>
             <p className="text-gray-400 font-black uppercase tracking-tighter text-xl italic leading-none">No market data available matching your and select filter criteria</p>
          </div>
        )}
        <div className="bg-gray-50 px-8 py-4 border-t border-gray-100">
           <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest text-center italic">
              Data sourced from DAM portals. Prices updated daily at 8:30 AM.
           </p>
        </div>
      </div>
    </div>
  )
}
