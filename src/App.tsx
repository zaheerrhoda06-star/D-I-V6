/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, FormEvent } from 'react';
import { Job, CompanyInfo } from './types';
import { motion } from 'motion/react';
import { Calendar, Clock, Hash, User, Phone, MapPin, Car, RefreshCw } from 'lucide-react';
import { SignedIn, SignedOut, SignInButton, SignUpButton, UserButton } from '@clerk/clerk-react';
import JobList from './components/JobList';
import InvoiceGenerator from './components/InvoiceGenerator';
import CompanySettings from './components/CompanySettings';
import SavedInvoices from './components/SavedInvoices';
import Reports from './components/Reports';
import FloatingNav from './components/FloatingNav';

// Auth screen component for unsigned users
function AuthScreen() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-black flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-emerald-900/20 via-transparent to-transparent" />
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="max-w-md w-full bg-gray-800/60 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-gray-700/50 text-center relative"
      >
        <div className="w-16 h-16 bg-emerald-600/20 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-emerald-500/30">
          <Car className="text-emerald-400" size={32} />
        </div>
        <h1 className="text-4xl font-extrabold text-white mb-2 tracking-tight">
          Towing Job Manager
        </h1>
        <p className="text-gray-400 mb-8 text-lg">
          Please sign in to access the application
        </p>
        
        <div className="space-y-3">
          <SignInButton mode="modal">
            <button className="w-full py-3.5 px-4 rounded-xl font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-all shadow-lg shadow-emerald-900/30 hover:shadow-emerald-900/50">
              Sign In
            </button>
          </SignInButton>
          <SignUpButton mode="modal">
            <button className="w-full py-3.5 px-4 rounded-xl font-semibold bg-gray-700/60 hover:bg-gray-600 text-white transition-all border border-gray-600">
              Sign Up
            </button>
          </SignUpButton>
        </div>
      </motion.div>
    </div>
  );
}

// Main app component for signed-in users
function MainApp() {
  const [date, setDate] = useState('');
  const [timeReceived, setTimeReceived] = useState('');
  const [obNumber, setObNumber] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [contactOnScene, setContactOnScene] = useState('');
  const [pickupLocation, setPickupLocation] = useState('');
  const [dropoffLocation, setDropoffLocation] = useState('');
  const [vehicleDetails, setVehicleDetails] = useState('');
  const [notes, setNotes] = useState('');
  const [towClass, setTowClass] = useState('Normal Recovery');
  const [vehicleUse, setVehicleUse] = useState('Normal Sling');
  const [price, setPrice] = useState<number | ''>('');
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [jobs, setJobs] = useState<Job[]>([]);
  const [savedCustomers, setSavedCustomers] = useState<string[]>([]);
  const [companyInfo, setCompanyInfo] = useState<CompanyInfo>({
    name: 'Your Company Name',
    address: 'Your Company Address',
    phone: 'Your Company Phone',
    email: 'your@company.com',
  });
  const [currentView, setCurrentView] = useState<'dispatch' | 'jobList' | 'invoice' | 'settings' | 'savedInvoices' | 'reports'>('dispatch');
  const [selectedJobForInvoice, setSelectedJobForInvoice] = useState<Job | null>(null);
  const [selectedJobForDetails, setSelectedJobForDetails] = useState<Job | null>(null);
  const [editingJobId, setEditingJobId] = useState<string | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  useEffect(() => {
    const storedJobs = localStorage.getItem('towingJobs');
    if (storedJobs) {
      setJobs(JSON.parse(storedJobs));
    }

    const storedCompanyInfo = localStorage.getItem('companyInfo');
    if (storedCompanyInfo) {
      setCompanyInfo(JSON.parse(storedCompanyInfo));
    }

    const storedCustomers = localStorage.getItem('savedCustomers');
    if (storedCustomers) {
      setSavedCustomers(JSON.parse(storedCustomers));
    }


    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    setDate(`${yyyy}-${mm}-${dd}`);

    const hh = String(today.getHours()).padStart(2, '0');
    const min = String(today.getMinutes()).padStart(2, '0');
    setTimeReceived(`${hh}:${min}`);

    if (storedCompanyInfo) {
      const info = JSON.parse(storedCompanyInfo);
      setInvoiceNumber(info.nextInvoiceNumber?.toString() || '1001');
    }
  }, []);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    const jobDetails = `*${editingJobId ? 'Updated' : 'New'} Towing Job*\n\n` +
                       `*Invoice Number:* INV-${invoiceNumber}\n` +
                       `*Date:* ${date}\n` +
                       `*Time Received:* ${timeReceived}\n` +
                       `*OB Number:* ${obNumber}\n` +
                       `*Customer:* ${customerName}\n` +
                       `*Contact on Scene:* ${contactOnScene}\n` +
                       `*Pickup:* ${pickupLocation}\n` +
                       (dropoffLocation ? `*Dropoff:* ${dropoffLocation}\n` : '') +
                       `*Vehicle:* ${vehicleDetails}\n` +
                       `*Tow Class:* ${towClass}\n` +
                       `*Vehicle Use:* ${vehicleUse}\n` +
                       (notes ? `*Notes:* ${notes}\n` : '');

    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(jobDetails)}`;

    setPrice('');

    try {
      window.open(whatsappUrl, '_blank');
      setMessage('WhatsApp opened with job details. Please select a contact to send.');
      
      if (editingJobId) {
        const updatedJobs = jobs.map(j => j.id === editingJobId ? {
          ...j,
          date,
          timeReceived,
          obNumber,
          customerName,
          contactOnScene,
          pickupLocation,
          dropoffLocation,
          vehicleDetails,
          towClass,
          vehicleUse,
          notes,
          price: price === '' ? undefined : price,
          invoiceNumber: `INV-${invoiceNumber}`,
          invoiceStatus: null
        } : j);
        setJobs(updatedJobs);
        localStorage.setItem('towingJobs', JSON.stringify(updatedJobs));
        setInvoiceNumber(companyInfo.nextInvoiceNumber?.toString() || '1001');
        setEditingJobId(null);
        setMessage('Job updated successfully and WhatsApp opened.');
        setCurrentView('jobList');
      } else {
        const nextNum = (parseInt(invoiceNumber) || 1000) + 1;
        setInvoiceNumber(nextNum.toString());

        const newJob: Job = {
          id: Date.now().toString(),
          date,
          timeReceived,
          obNumber,
          customerName,
          contactOnScene,
          pickupLocation,
          dropoffLocation,
          vehicleDetails,
          towClass,
          vehicleUse,
          notes,
          price: price === '' ? undefined : price,
          invoiceGenerated: true,
          invoiceNumber: `INV-${invoiceNumber}`,
        };

        const updatedJobs = [newJob, ...jobs];
        setJobs(updatedJobs);
        localStorage.setItem('towingJobs', JSON.stringify(updatedJobs));

        const updatedCompanyInfo = {
          ...companyInfo,
          nextInvoiceNumber: nextNum
        };
        setCompanyInfo(updatedCompanyInfo);
        localStorage.setItem('companyInfo', JSON.stringify(updatedCompanyInfo));

        if (!savedCustomers.includes(customerName)) {
          const updatedCustomers = [customerName, ...savedCustomers];
          setSavedCustomers(updatedCustomers);
          localStorage.setItem('savedCustomers', JSON.stringify(updatedCustomers));
        }
      }

      setCustomerName('');
      setContactOnScene('');
      setPickupLocation('');
      setDropoffLocation('');
      setVehicleDetails('');
      setNotes('');
      setTowClass('Normal Recovery');
      setVehicleUse('Normal Sling');
      setObNumber('');
      setPrice('');
      
      const today = new Date();
      const yyyy = today.getFullYear();
      const mm = String(today.getMonth() + 1).padStart(2, '0');
      const dd = String(today.getDate()).padStart(2, '0');
      setDate(`${yyyy}-${mm}-${dd}`);
      const hh = String(today.getHours()).padStart(2, '0');
      const min = String(today.getMinutes()).padStart(2, '0');
      setTimeReceived(`${hh}:${min}`);

    } catch (error) {
      console.error('Error opening WhatsApp:', error);
      setMessage('An error occurred while trying to open WhatsApp.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveOnly = () => {
    if (!editingJobId) return;
    
    const updatedJobs = jobs.map(j => j.id === editingJobId ? {
      ...j,
      date,
      timeReceived,
      obNumber,
      customerName,
      contactOnScene,
      pickupLocation,
      dropoffLocation,
      vehicleDetails,
      towClass,
      vehicleUse,
      notes,
      price: price === '' ? undefined : price,
      invoiceNumber: `INV-${invoiceNumber}`,
      invoiceStatus: null
    } : j);
    setJobs(updatedJobs);
    localStorage.setItem('towingJobs', JSON.stringify(updatedJobs));
    setInvoiceNumber(companyInfo.nextInvoiceNumber?.toString() || '1001');
    setEditingJobId(null);
    setMessage('Job saved successfully.');

    if (!savedCustomers.includes(customerName)) {
      const updatedCustomers = [customerName, ...savedCustomers];
      setSavedCustomers(updatedCustomers);
      localStorage.setItem('savedCustomers', JSON.stringify(updatedCustomers));
    }
    
    setCustomerName('');
    setContactOnScene('');
    setPickupLocation('');
    setDropoffLocation('');
    setVehicleDetails('');
    setNotes('');
    setTowClass('Normal Recovery');
    setVehicleUse('Normal Sling');
    setObNumber('');
    setPrice('');
    
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    setDate(`${yyyy}-${mm}-${dd}`);
    const hh = String(today.getHours()).padStart(2, '0');
    const min = String(today.getMinutes()).padStart(2, '0');
    setTimeReceived(`${hh}:${min}`);
    
    setCurrentView('jobList');
  };

  const handleSaveWithoutDispatch = () => {
    if (!customerName || !contactOnScene || !pickupLocation || !vehicleDetails || !obNumber) {
      setMessage('Please fill in all required fields.');
      return;
    }
    
    const nextNum = (parseInt(invoiceNumber) || 1000) + 1;
    
    const newJob: Job = {
      id: Date.now().toString(),
      date,
      timeReceived,
      obNumber,
      customerName,
      contactOnScene,
      pickupLocation,
      dropoffLocation,
      vehicleDetails,
      towClass,
      vehicleUse,
      notes,
      price: price === '' ? undefined : price,
      invoiceGenerated: true,
      invoiceNumber: `INV-${invoiceNumber}`,
    };
    
    const updatedJobs = [newJob, ...jobs];
    setJobs(updatedJobs);
    localStorage.setItem('towingJobs', JSON.stringify(updatedJobs));
    
    const updatedCompanyInfo = {
      ...companyInfo,
      nextInvoiceNumber: nextNum
    };
    setCompanyInfo(updatedCompanyInfo);
    localStorage.setItem('companyInfo', JSON.stringify(updatedCompanyInfo));
    setInvoiceNumber(nextNum.toString());
    
    if (!savedCustomers.includes(customerName)) {
      const updatedCustomers = [customerName, ...savedCustomers];
      setSavedCustomers(updatedCustomers);
      localStorage.setItem('savedCustomers', JSON.stringify(updatedCustomers));
    }

    setMessage('Job saved successfully without dispatch.');
    
    setCustomerName('');
    setContactOnScene('');
    setPickupLocation('');
    setDropoffLocation('');
    setVehicleDetails('');
    setNotes('');
    setTowClass('Normal Recovery');
    setVehicleUse('Normal Sling');
    setObNumber('');
    setPrice('');
    
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    setDate(`${yyyy}-${mm}-${dd}`);
    const hh = String(today.getHours()).padStart(2, '0');
    const min = String(today.getMinutes()).padStart(2, '0');
    setTimeReceived(`${hh}:${min}`);
  };

  const handleGenerateInvoice = (job: Job) => {
    if (job.invoiceGenerated && job.invoiceNumber) {
      setSelectedJobForInvoice(job);
      setCurrentView('invoice');
      return;
    }

    const nextNum = companyInfo.nextInvoiceNumber || 1001;
    const invoiceNumber = `INV-${nextNum}`;
    
    const updatedJobs = jobs.map(j =>
      j.id === job.id ? { ...j, invoiceGenerated: true, invoiceNumber, invoiceStatus: 'ready' } : j
    );
    setJobs(updatedJobs);
    localStorage.setItem('towingJobs', JSON.stringify(updatedJobs));

    const updatedCompanyInfo = {
      ...companyInfo,
      nextInvoiceNumber: nextNum + 1
    };
    setCompanyInfo(updatedCompanyInfo);
    localStorage.setItem('companyInfo', JSON.stringify(updatedCompanyInfo));

    setSelectedJobForInvoice({ ...job, invoiceGenerated: true, invoiceNumber, invoiceStatus: 'ready' });
    setCurrentView('invoice');
  };

  const handleInvoiceDownloaded = () => {
    if (selectedJobForInvoice) {
      const updatedJobs = jobs.map(j =>
        j.id === selectedJobForInvoice.id ? { ...j, invoiceStatus: 'downloaded' } : j
      );
      setJobs(updatedJobs);
      localStorage.setItem('towingJobs', JSON.stringify(updatedJobs));
      
      setSelectedJobForInvoice({ ...selectedJobForInvoice, invoiceStatus: 'downloaded' });
    }
  };

  const handleSaveCompanyInfo = (info: CompanyInfo) => {
    setCompanyInfo(info);
    localStorage.setItem('companyInfo', JSON.stringify(info));
  };

  const handleEditJob = (job: Job) => {
    setEditingJobId(job.id);
    setDate(job.date);
    setTimeReceived(job.timeReceived);
    setObNumber(job.obNumber);
    setCustomerName(job.customerName);
    setContactOnScene(job.contactOnScene);
    setPickupLocation(job.pickupLocation);
    setDropoffLocation(job.dropoffLocation || '');
    setVehicleDetails(job.vehicleDetails);
    setTowClass(job.towClass);
    setVehicleUse(job.vehicleUse);
    setNotes(job.notes || '');
    setPrice(job.price || '');
    const existingInvoiceNum = job.invoiceNumber ? job.invoiceNumber.replace('INV-', '') : (companyInfo.nextInvoiceNumber?.toString() || '1001');
    setInvoiceNumber(existingInvoiceNum);
    setCurrentView('dispatch');
    setSelectedJobForDetails(null);
  };

  const handleViewDetails = (job: Job) => {
    setSelectedJobForDetails(job);
    setShowDetailsModal(true);
  };

  const handleDeleteJob = (jobId: string) => {
    if (window.confirm('Are you sure you want to delete this job? This action cannot be undone.')) {
      const updatedJobs = jobs.filter(job => job.id !== jobId);
      setJobs(updatedJobs);
      localStorage.setItem('towingJobs', JSON.stringify(updatedJobs));
      setMessage('Job deleted successfully.');
    }
  };

  const handleRefresh = () => {
    const storedJobs = localStorage.getItem('towingJobs');
    if (storedJobs) {
      setJobs(JSON.parse(storedJobs));
    }

    if (currentView === 'dispatch') {
      setEditingJobId(null);
      setCustomerName('');
      setContactOnScene('');
      setPickupLocation('');
      setDropoffLocation('');
      setVehicleDetails('');
      setNotes('');
      setTowClass('Normal Recovery');
      setVehicleUse('Normal Sling');
      setObNumber('');
      setPrice('');
      
      const today = new Date();
      const yyyy = today.getFullYear();
      const mm = String(today.getMonth() + 1).padStart(2, '0');
      const dd = String(today.getDate()).padStart(2, '0');
      setDate(`${yyyy}-${mm}-${dd}`);
      const hh = String(today.getHours()).padStart(2, '0');
      const min = String(today.getMinutes()).padStart(2, '0');
      setTimeReceived(`${hh}:${min}`);

      const storedCompanyInfo = localStorage.getItem('companyInfo');
      if (storedCompanyInfo) {
        const info = JSON.parse(storedCompanyInfo);
        setInvoiceNumber(info.nextInvoiceNumber?.toString() || '1001');
      }
      
      setMessage('Form cleared successfully.');
    } else {
      setMessage('Jobs refreshed successfully.');
    }
    setTimeout(() => setMessage(''), 3000);
  };


  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-black text-white pb-28"
    >
      <div className="sticky top-0 z-40 bg-gray-900/70 backdrop-blur-xl border-b border-gray-800/60">
        <div className={`${currentView === 'invoice' ? 'max-w-5xl' : 'max-w-3xl'} mx-auto px-4 sm:px-6 lg:px-8 py-4`}>
          <div className="flex justify-between items-center">
            <motion.h1
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-2xl sm:text-3xl font-extrabold text-emerald-400 font-sans tracking-tight"
            >
              Towing Job Manager
            </motion.h1>
            <UserButton afterSignOutUrl="/" />
          </div>
        </div>
      </div>

      <div className={`${currentView === 'invoice' ? 'max-w-5xl' : 'max-w-3xl'} mx-auto px-4 sm:px-6 lg:px-8 pt-6`}>
        {message && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mb-6 p-4 rounded-2xl border ${
              message.includes('error') || message.includes('An error')
                ? 'bg-red-600/10 border-red-500/40 text-red-300'
                : 'bg-emerald-600/10 border-emerald-500/40 text-emerald-300'
            }`}
          >
            {message}
          </motion.div>
        )}

        {currentView === 'dispatch' && (
          <motion.form
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            onSubmit={handleSubmit}
            className="space-y-6"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-emerald-300">Dispatch Job</h2>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                type="button"
                onClick={handleRefresh}
                className="flex items-center gap-2 bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/40 text-blue-300 text-sm py-2 px-4 rounded-xl transition-colors"
              >
                <RefreshCw size={16} />
                Refresh
              </motion.button>
            </div>
            {editingJobId && (
              <div className="bg-blue-600/10 border border-blue-500/40 p-4 rounded-2xl flex justify-between items-center">
                <span className="text-blue-300 font-semibold">Editing Job: {obNumber}</span>
                <button
                  type="button"
                  onClick={() => {
                    setEditingJobId(null);
                    setCustomerName('');
                    setContactOnScene('');
                    setPickupLocation('');
                    setDropoffLocation('');
                    setVehicleDetails('');
                    setNotes('');
                    setTowClass('Normal Recovery');
                    setVehicleUse('Normal Sling');
                    setObNumber('');
                    setPrice('');
                    const storedCompanyInfo = localStorage.getItem('companyInfo');
                    if (storedCompanyInfo) {
                      const info = JSON.parse(storedCompanyInfo);
                      setInvoiceNumber(info.nextInvoiceNumber?.toString() || '1001');
                    }
                  }}
                  className="text-blue-400 hover:text-blue-300 text-sm font-medium"
                >
                  Cancel
                </button>
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="relative group">
                <Hash className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-emerald-400 transition-colors" size={20} />
                <input
                  type="text"
                  id="invoiceNumber"
                  className="w-full pl-10 pr-4 py-3 bg-gray-800/50 border border-gray-700/60 rounded-xl focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500/60 text-white placeholder-gray-500 transition-all"
                  placeholder="Invoice Number"
                  value={invoiceNumber}
                  onChange={(e) => setInvoiceNumber(e.target.value)}
                  readOnly={editingJobId === null}
                  required
                />
              </div>
              <div className="relative group">
                <Hash className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-emerald-400 transition-colors" size={20} />
                <input
                  type="text"
                  id="obNumber"
                  className="w-full pl-10 pr-4 py-3 bg-gray-800/50 border border-gray-700/60 rounded-xl focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500/60 text-white placeholder-gray-500 transition-all"
                  placeholder="OB Number"
                  value={obNumber}
                  onChange={(e) => setObNumber(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="relative group">
                <label htmlFor="date" className="block text-sm font-medium text-gray-400 mb-1.5">Date</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-emerald-400 transition-colors" size={20} />
                  <input
                    type="date"
                    id="date"
                    className="w-full pl-10 pr-4 py-3 bg-gray-800/50 border border-gray-700/60 rounded-xl focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500/60 text-white placeholder-gray-500 transition-all"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="relative group">
                <label htmlFor="timeReceived" className="block text-sm font-medium text-gray-400 mb-1.5">Time Received</label>
                <div className="relative">
                  <Clock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-emerald-400 transition-colors" size={20} />
                  <input
                    type="time"
                    id="timeReceived"
                    className="w-full pl-10 pr-4 py-3 bg-gray-800/50 border border-gray-700/60 rounded-xl focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500/60 text-white placeholder-gray-500 transition-all"
                    value={timeReceived}
                    onChange={(e) => setTimeReceived(e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>

            <div className="mb-6">
              <label htmlFor="customerName" className="block text-sm font-medium text-gray-400 mb-1.5">Customer Name</label>
              <div className="relative group">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-emerald-400 transition-colors" size={20} />
                <input
                  type="text"
                  id="customerName"
                  list="customerNames"
                  className="w-full pl-10 pr-4 py-3 bg-gray-800/50 border border-gray-700/60 rounded-xl focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500/60 text-white placeholder-gray-500 transition-all"
                  placeholder="Customer Name"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  required
                />
                <datalist id="customerNames">
                  {savedCustomers.map((customer, index) => (
                    <option key={index} value={customer} />
                  ))}
                </datalist>
              </div>
            </div>

            <div className="mb-6">
              <label htmlFor="contactOnScene" className="block text-sm font-medium text-gray-400 mb-1.5">Contact on Scene</label>
              <div className="relative group">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-emerald-400 transition-colors" size={20} />
                <input
                  type="text"
                  id="contactOnScene"
                  className="w-full pl-10 pr-4 py-3 bg-gray-800/50 border border-gray-700/60 rounded-xl focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500/60 text-white placeholder-gray-500 transition-all"
                  placeholder="Contact Number"
                  value={contactOnScene}
                  onChange={(e) => setContactOnScene(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="mb-6">
              <label htmlFor="pickupLocation" className="block text-sm font-medium text-gray-400 mb-1.5">Pickup Location</label>
              <div className="relative group">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-emerald-400 transition-colors" size={20} />
                <input
                  type="text"
                  id="pickupLocation"
                  className="w-full pl-10 pr-4 py-3 bg-gray-800/50 border border-gray-700/60 rounded-xl focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500/60 text-white placeholder-gray-500 transition-all"
                  placeholder="Pickup Address"
                  value={pickupLocation}
                  onChange={(e) => setPickupLocation(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="mb-6">
              <label htmlFor="dropoffLocation" className="block text-sm font-medium text-gray-400 mb-1.5">Dropoff Location (Optional)</label>
              <div className="relative group">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-emerald-400 transition-colors" size={20} />
                <input
                  type="text"
                  id="dropoffLocation"
                  className="w-full pl-10 pr-4 py-3 bg-gray-800/50 border border-gray-700/60 rounded-xl focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500/60 text-white placeholder-gray-500 transition-all"
                  placeholder="Dropoff Address"
                  value={dropoffLocation}
                  onChange={(e) => setDropoffLocation(e.target.value)}
                />
              </div>
            </div>

            <div className="mb-6">
              <label htmlFor="vehicleDetails" className="block text-sm font-medium text-gray-400 mb-1.5">Vehicle Details</label>
              <div className="relative group">
                <Car className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-emerald-400 transition-colors" size={20} />
                <input
                  type="text"
                  id="vehicleDetails"
                  className="w-full pl-10 pr-4 py-3 bg-gray-800/50 border border-gray-700/60 rounded-xl focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500/60 text-white placeholder-gray-500 transition-all"
                  placeholder="Make, Model, Year, Color, Plate"
                  value={vehicleDetails}
                  onChange={(e) => setVehicleDetails(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="relative">
                <label htmlFor="towClass" className="block text-sm font-medium text-gray-400 mb-1.5">Tow Class</label>
                <select
                  id="towClass"
                  className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700/60 rounded-xl focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500/60 text-white appearance-none cursor-pointer"
                  value={towClass}
                  onChange={(e) => setTowClass(e.target.value)}
                  required
                >
                  <option value="Normal Recovery">Normal Recovery</option>
                  <option value="Heavy under 8 ton">Heavy under 8 ton</option>
                </select>
              </div>
              <div className="relative">
               <label htmlFor="vehicleUse" className="block text-sm font-medium text-gray-400 mb-1.5">Vehicle Use</label>
               <select
                 id="vehicleUse"
                 className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700/60 rounded-xl focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500/60 text-white appearance-none cursor-pointer"
                 value={vehicleUse}
                 onChange={(e) => setVehicleUse(e.target.value)}
                 required
               >
                 <option value="Normal Sling">Normal Sling</option>
                 <option value="4x4 Sling">4x4 Sling</option>
                 <option value="Flatbed">Flatbed</option>
                 <option value="4x4 + Flatbed">4x4 + Flatbed</option>
               </select>
             </div>
            </div>

            <div className="mb-6">
              <label htmlFor="notes" className="block text-sm font-medium text-gray-400 mb-1.5">Notes (Optional)</label>
              <textarea
                id="notes"
                className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700/60 rounded-xl focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500/60 text-white placeholder-gray-500 transition-all resize-none"
                placeholder="Additional notes..."
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <div className="mb-6">
              <label htmlFor="price" className="block text-sm font-medium text-gray-400 mb-1.5">Price (Optional)</label>
              <input
                type="number"
                id="price"
                className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700/60 rounded-xl focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500/60 text-white placeholder-gray-500 transition-all"
                placeholder="0.00"
                value={price}
                onChange={(e) => setPrice(e.target.value === '' ? '' : parseFloat(e.target.value))}
              />
            </div>

            <div className="flex gap-3">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={loading}
                className="flex-1 py-3.5 px-6 rounded-xl font-semibold bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800 text-white transition-all shadow-lg shadow-emerald-900/30"
              >
                {loading ? 'Processing...' : 'Send via WhatsApp & Save'}
              </motion.button>
              {editingJobId && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  onClick={handleSaveOnly}
                  className="px-6 py-3.5 rounded-xl font-semibold bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/40 text-blue-300 transition-all"
                >
                  Save Only
                </motion.button>
              )}
              {!editingJobId && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  onClick={handleSaveWithoutDispatch}
                  className="px-6 py-3.5 rounded-xl font-semibold bg-gray-700/40 hover:bg-gray-700/60 border border-gray-600/50 text-gray-300 transition-all"
                >
                  Save Without Dispatch
                </motion.button>
              )}
            </div>
          </motion.form>
        )}

        {currentView === 'jobList' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <JobList
              jobs={jobs}
              onEditJob={handleEditJob}
              onDeleteJob={handleDeleteJob}
              onGenerateInvoice={handleGenerateInvoice}
              onViewDetails={handleViewDetails}
              onRefresh={handleRefresh}
            />
          </motion.div>
        )}

        {currentView === 'savedInvoices' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <SavedInvoices />
          </motion.div>
        )}

        {currentView === 'reports' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Reports jobs={jobs} />
          </motion.div>
        )}

        {currentView === 'invoice' && selectedJobForInvoice && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <InvoiceGenerator
              job={selectedJobForInvoice}
              companyInfo={companyInfo}
              onBack={() => setCurrentView('jobList')}
              onDownload={handleInvoiceDownloaded}
            />
          </motion.div>
        )}

        {currentView === 'settings' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <CompanySettings 
              companyInfo={companyInfo} 
              onSave={handleSaveCompanyInfo}
            />
          </motion.div>
        )}
      </div>

      <FloatingNav currentView={currentView} onNavigate={setCurrentView} />
      
      {/* Job Details Modal */}
      {showDetailsModal && selectedJobForDetails && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.2 }}
            className="bg-gray-800/90 backdrop-blur-xl rounded-3xl shadow-2xl p-6 sm:p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-gray-700/50"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-emerald-300">Job Details</h2>
              <button
                onClick={() => setShowDetailsModal(false)}
                className="text-gray-400 hover:text-white text-3xl leading-none w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-700/50 transition-colors"
              >
                &times;
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="bg-gray-700/30 p-5 rounded-2xl border border-gray-700/50">
                <h3 className="text-lg font-bold text-emerald-300 mb-2">Job OB: {selectedJobForDetails.obNumber}</h3>
                {selectedJobForDetails.invoiceNumber && (
                  <p className="text-purple-300 text-xs font-mono">Invoice: {selectedJobForDetails.invoiceNumber}</p>
                )}
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-gray-700/20 p-4 rounded-2xl border border-gray-700/30">
                  <p className="text-gray-500 text-sm">Customer Name</p>
                  <p className="text-white font-medium">{selectedJobForDetails.customerName}</p>
                </div>
                <div className="bg-gray-700/20 p-4 rounded-2xl border border-gray-700/30">
                  <p className="text-gray-500 text-sm">Contact on Scene</p>
                  <p className="text-white font-medium">{selectedJobForDetails.contactOnScene}</p>
                </div>
                <div className="bg-gray-700/20 p-4 rounded-2xl border border-gray-700/30">
                  <p className="text-gray-500 text-sm">Pickup Location</p>
                  <p className="text-white font-medium">{selectedJobForDetails.pickupLocation}</p>
                </div>
                <div className="bg-gray-700/20 p-4 rounded-2xl border border-gray-700/30">
                  <p className="text-gray-500 text-sm">Dropoff Location</p>
                  <p className="text-white font-medium">{selectedJobForDetails.dropoffLocation || 'N/A'}</p>
                </div>
                <div className="bg-gray-700/20 p-4 rounded-2xl border border-gray-700/30">
                  <p className="text-gray-500 text-sm">Vehicle Details</p>
                  <p className="text-white font-medium">{selectedJobForDetails.vehicleDetails}</p>
                </div>
                <div className="bg-gray-700/20 p-4 rounded-2xl border border-gray-700/30">
                  <p className="text-gray-500 text-sm">Tow Class</p>
                  <p className="text-white font-medium">{selectedJobForDetails.towClass}</p>
                </div>
                <div className="bg-gray-700/20 p-4 rounded-2xl border border-gray-700/30">
                  <p className="text-gray-500 text-sm">Vehicle Use</p>
                  <p className="text-white font-medium">{selectedJobForDetails.vehicleUse}</p>
                </div>
                <div className="bg-gray-700/20 p-4 rounded-2xl border border-gray-700/30">
                  <p className="text-gray-500 text-sm">Date & Time</p>
                  <p className="text-white font-medium">{selectedJobForDetails.date} at {selectedJobForDetails.timeReceived}</p>
                </div>
              </div>
              
              {selectedJobForDetails.notes && (
                <div className="bg-gray-700/20 p-4 rounded-2xl border border-gray-700/30">
                  <p className="text-gray-500 text-sm">Notes</p>
                  <p className="text-white whitespace-pre-wrap">{selectedJobForDetails.notes}</p>
                </div>
              )}
              
              {selectedJobForDetails.price && (
                <div className="bg-gray-700/20 p-4 rounded-2xl border border-gray-700/30">
                  <p className="text-gray-500 text-sm">Price</p>
                  <p className="text-white font-medium text-xl">R{selectedJobForDetails.price.toFixed(2)}</p>
                </div>
              )}
              
              <div className="bg-gray-700/20 p-4 rounded-2xl border border-gray-700/30">
                <p className="text-gray-500 text-sm">Invoice Generated</p>
                <p className="text-white font-medium">
                  {selectedJobForDetails.invoiceGenerated ?
                    `Yes (${selectedJobForDetails.invoiceNumber})` :
                    'No'}
                </p>
              </div>
            </div>
            
            <div className="mt-6 flex justify-end">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowDetailsModal(false)}
                className="bg-gray-700/60 hover:bg-gray-700 text-white px-6 py-2.5 rounded-xl border border-gray-600/50 transition-colors"
              >
                Close
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}

    </motion.div>
  );
}

export default function App() {
  return (
    <>
      <SignedIn>
        <MainApp />
      </SignedIn>
      <SignedOut>
        <AuthScreen />
      </SignedOut>
    </>
  );
}
