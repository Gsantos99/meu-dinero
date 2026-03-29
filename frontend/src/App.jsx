import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import UploadInvoice from './pages/UploadInvoice';
import RecurringExpenses from './pages/RecurringExpenses';
import Transactions from './pages/Transactions';

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />
        {/* Main content — offset by sidebar width */}
        <main className="flex-1 ml-20 p-6 md:p-10">
          <div className="max-w-[1600px] mx-auto w-full">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/transactions" element={<Transactions />} />
              <Route path="/recurring" element={<RecurringExpenses />} />
              <Route path="/upload" element={<UploadInvoice />} />
            </Routes>
          </div>
        </main>
      </div>
    </BrowserRouter>
  );
}
