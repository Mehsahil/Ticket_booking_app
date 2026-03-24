import React, { useState, useEffect } from 'react';

const API_URL = 'http://localhost:5000/api';

function App() {
  const [step, setStep] = useState(1); // 1: Movies, 2: Checkout, 3: Receipt
  const [movies, setMovies] = useState([]);
  const [cart, setCart] = useState({});
  const [userDetails, setUserDetails] = useState({ name: '', phone: '' });
  const [bookingId, setBookingId] = useState(null);

  useEffect(() => {
    fetch(`${API_URL}/movies`).then(res => res.json()).then(setMovies);
  }, []);

  const updateQty = (id, delta) => {
    setCart(prev => {
      const currentQty = prev[id] || 0;
      const newQty = Math.max(0, currentQty + delta);
      return { ...prev, [id]: newQty };
    });
  };

  const calculateTotal = () => {
    return Object.entries(cart).reduce((acc, [id, qty]) => {
      const movie = movies.find(m => m.id === parseInt(id));
      return acc + (movie ? movie.price * qty : 0);
    }, 0);
  };

  const handleConfirm = (e) => {
    e.preventDefault();
    const orderData = {
      ...userDetails,
      items: Object.entries(cart).map(([id, qty]) => ({
        title: movies.find(m => m.id === parseInt(id)).title,
        qty
      })),
      total: calculateTotal()
    };

    fetch(`${API_URL}/book`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderData)
    })
    .then(res => res.json())
    .then(data => {
      setBookingId(data.booking_id);
      setStep(3);
    });
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white font-sans pb-20">
      {/* Header */}
      <nav className="bg-red-700 p-4 shadow-xl sticky top-0 z-50">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-black tracking-tighter italic">MIRAJ CINEMAS</h1>
          <div className="text-sm font-bold bg-white/20 px-3 py-1 rounded">Total: ₹{calculateTotal()}</div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">
        {/* STEP 1: MOVIE LIST */}
        {step === 1 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {movies.map(movie => (
              <div key={movie.id} className="bg-slate-800 rounded-2xl overflow-hidden border border-slate-700 hover:border-red-500 transition-all shadow-2xl">
                <img src={movie.image} alt={movie.title} className="w-full h-80 object-cover" />
                <div className="p-5">
                  <h3 className="text-xl font-bold mb-2 h-14">{movie.title}</h3>
                  <p className="text-red-400 font-bold text-lg mb-4">₹{movie.price}</p>
                  <div className="flex items-center justify-between bg-slate-900 p-2 rounded-lg">
                    <button onClick={() => updateQty(movie.id, -1)} className="w-8 h-8 bg-slate-700 rounded-full text-xl">-</button>
                    <span className="font-bold text-xl">{cart[movie.id] || 0}</span>
                    <button onClick={() => updateQty(movie.id, 1)} className="w-8 h-8 bg-red-600 rounded-full text-xl">+</button>
                  </div>
                </div>
              </div>
            ))}
            <div className="col-span-full mt-10 flex justify-center">
              <button 
                onClick={() => calculateTotal() > 0 && setStep(2)}
                className={`px-12 py-4 rounded-full font-bold text-xl shadow-lg transition-all ${calculateTotal() > 0 ? 'bg-red-600 hover:bg-red-500 scale-105' : 'bg-gray-600 cursor-not-allowed'}`}
              >
                Proceed to Checkout
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: CHECKOUT */}
        {step === 2 && (
          <div className="max-w-2xl mx-auto bg-slate-800 p-8 rounded-3xl border border-slate-700 shadow-2xl">
            <h2 className="text-3xl font-bold mb-6 text-center">Confirm Details</h2>
            <form onSubmit={handleConfirm} className="space-y-6">
              <div>
                <label className="block text-sm text-gray-400 mb-2">Full Name</label>
                <input required className="w-full bg-slate-900 border border-slate-700 p-4 rounded-xl focus:ring-2 focus:ring-red-500 outline-none" value={userDetails.name} onChange={e => setUserDetails({...userDetails, name: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-2">Phone Number</label>
                <input required type="tel" className="w-full bg-slate-900 border border-slate-700 p-4 rounded-xl focus:ring-2 focus:ring-red-500 outline-none" value={userDetails.phone} onChange={e => setUserDetails({...userDetails, phone: e.target.value})} />
              </div>
              <div className="border-t border-slate-700 pt-6">
                <p className="text-xl font-bold mb-4">Summary:</p>
                {Object.entries(cart).map(([id, qty]) => qty > 0 && (
                  <div key={id} className="flex justify-between text-gray-300 mb-2">
                    <span>{movies.find(m => m.id === parseInt(id)).title} (x{qty})</span>
                    <span>₹{movies.find(m => m.id === parseInt(id)).price * qty}</span>
                  </div>
                ))}
                <div className="flex justify-between text-2xl font-black text-red-500 mt-4">
                  <span>Total Amount</span>
                  <span>₹{calculateTotal()}</span>
                </div>
              </div>
              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setStep(1)} className="flex-1 bg-slate-700 py-4 rounded-xl font-bold">Back</button>
                <button type="submit" className="flex-1 bg-red-600 py-4 rounded-xl font-bold shadow-lg hover:bg-red-500">Confirm & Pay</button>
              </div>
            </form>
          </div>
        )}

        {/* STEP 3: RECEIPT */}
        {step === 3 && (
          <div className="max-w-md mx-auto bg-white text-slate-900 p-10 rounded-sm shadow-2xl border-t-8 border-red-600 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <h1 className="text-4xl font-black -rotate-12">PAID</h1>
            </div>
            <h2 className="text-2xl font-black text-center mb-6 uppercase tracking-widest">Booking Receipt</h2>
            <div className="space-y-4 mb-8">
              <div className="flex justify-between text-sm"><span className="text-gray-500">Order ID:</span> <span className="font-mono">#MIRAJ-2026-{bookingId}</span></div>
              <div className="flex justify-between text-sm"><span className="text-gray-500">Customer:</span> <span className="font-bold">{userDetails.name}</span></div>
              <div className="flex justify-between text-sm"><span className="text-gray-500">Phone:</span> <span>{userDetails.phone}</span></div>
            </div>
            <div className="border-y-2 border-dashed border-gray-300 py-4 mb-6">
               {Object.entries(cart).map(([id, qty]) => qty > 0 && (
                  <div key={id} className="flex justify-between mb-2">
                    <span>{movies.find(m => m.id === parseInt(id)).title} x{qty}</span>
                    <span className="font-bold">₹{movies.find(m => m.id === parseInt(id)).price * qty}</span>
                  </div>
                ))}
            </div>
            <div className="text-center">
              <p className="text-gray-500 text-xs mb-1">Total Paid</p>
              <h3 className="text-4xl font-black mb-6">₹{calculateTotal()}</h3>
              <p className="text-sm font-medium">Please present this screen at the counter.</p>
              <button onClick={() => {setCart({}); setStep(1)}} className="mt-8 text-red-600 font-bold border-2 border-red-600 px-6 py-2 rounded hover:bg-red-50 transition-all">Book Another</button>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="fixed bottom-0 w-full bg-slate-950/90 backdrop-blur-md py-4 text-center border-t border-slate-800">
        <p className="text-slate-400 text-sm tracking-wide">
          Uplinks by: <span className="text-red-500 font-bold">Dhiraj Meshram</span> | <a href="mailto:dhirajxspam@gmail.com" className="hover:underline">dhirajxspam@gmail.com</a>
        </p>
      </footer>
    </div>
  );
}

export default App;
