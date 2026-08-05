import { Link } from 'react-router-dom';

const Home = () => (
  <div className="min-h-screen bg-gradient-to-b from-brand-50 to-white">
    <header className="max-w-6xl mx-auto flex items-center justify-between px-6 py-6">
      <div className="flex items-center gap-2">
        <div className="w-9 h-9 rounded-lg bg-brand-600 flex items-center justify-center text-white font-bold">M</div>
        <span className="font-semibold text-slate-800 text-lg">MediQueue</span>
      </div>
      <div className="flex gap-3">
        <Link to="/login" className="btn-secondary">Login</Link>
        <Link to="/register" className="btn-primary">Get Started</Link>
      </div>
    </header>

    <section className="max-w-4xl mx-auto text-center px-6 py-20">
      <span className="badge bg-brand-100 text-brand-700 mb-4">Real-time queue management</span>
      <h1 className="text-4xl md:text-5xl font-bold text-slate-800 leading-tight mb-5">
        Hospital appointments,<br /> without the waiting-room chaos
      </h1>
      <p className="text-slate-500 text-lg max-w-2xl mx-auto mb-8">
        Book appointments, track your live queue position, and get AI-recommended
        slots with the least congestion — all updated in real time.
      </p>
      <div className="flex justify-center gap-3">
        <Link to="/register" className="btn-primary px-6 py-3 text-base">Book an Appointment</Link>
        <Link to="/login" className="btn-secondary px-6 py-3 text-base">I'm a Doctor / Admin</Link>
      </div>
    </section>

    <section className="max-w-5xl mx-auto grid sm:grid-cols-3 gap-6 px-6 pb-20">
      {[
        { title: 'Live Queue Tracking', desc: 'See your exact position update instantly as patients ahead of you finish.' },
        { title: 'AI Slot Recommendations', desc: 'Get suggested time slots based on demand and historical congestion.' },
        { title: 'Role-Based Dashboards', desc: 'Purpose-built views for patients, doctors, and hospital admins.' },
      ].map((f) => (
        <div key={f.title} className="card">
          <h3 className="font-semibold text-slate-800 mb-2">{f.title}</h3>
          <p className="text-sm text-slate-500">{f.desc}</p>
        </div>
      ))}
    </section>
  </div>
);

export default Home;
