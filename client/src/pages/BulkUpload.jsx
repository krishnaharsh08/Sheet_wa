import React, { useRef, useState } from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import { CloudUpload, ChevronRight, ChevronLeft, FileCode, CheckCircle, Share2 } from 'lucide-react';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const BulkUpload = () => {
    const { user } = useAuth();
    const fileInputRef = useRef(null);
    const navigate = useNavigate();
    const [currentStep, setCurrentStep] = useState(1);
    
    // Step 1: File selection
    const [selectedFile, setSelectedFile] = useState(null);
    
    // Step 2 & 3: Parsed Data & Mapping
    const [parsedData, setParsedData] = useState([]);
    const [headers, setHeaders] = useState([]);
    const [mapping, setMapping] = useState({
        firstName: '',
        lastName: '',
        countryCode: '',
        phone: '',
        email: ''
    });

    // Used when the file has no country code column and a number has no prefix
    const [defaultCountryCode, setDefaultCountryCode] = useState('91');

    // Step 4: Upload State
    const [, setIsUploading] = useState(false);
    const [uploadStatus, setUploadStatus] = useState(null);
    const [uploadResults, setUploadResults] = useState(null);

    const steps = [
        { number: 1, label: 'Select File' },
        { number: 2, label: 'Review Data' },
        { number: 3, label: 'Map Data' },
        { number: 4, label: 'Upload Data' },
        { number: 5, label: 'Send Message' },
    ];

    const handleFileProcess = async () => {
        if (!selectedFile) return;

        const fileExtension = selectedFile.name.split('.').pop().toLowerCase();
        
        if (fileExtension === 'csv' || fileExtension === 'tsv') {
            Papa.parse(selectedFile, {
                header: true,
                skipEmptyLines: true,
                complete: function(results) {
                    setParsedData(results.data);
                    setHeaders(results.meta.fields || []);
                    autoMapHeaders(results.meta.fields || []);
                    setCurrentStep(2);
                }
            });
        } else if (fileExtension === 'xls' || fileExtension === 'xlsx') {
            const reader = new FileReader();
            reader.onload = (e) => {
                const data = new Uint8Array(e.target.result);
                const workbook = XLSX.read(data, { type: 'array' });
                const sheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[sheetName];
                const json = XLSX.utils.sheet_to_json(worksheet, { defval: "" });
                if (json.length > 0) {
                    const sheetHeaders = Object.keys(json[0]);
                    setParsedData(json);
                    setHeaders(sheetHeaders);
                    autoMapHeaders(sheetHeaders);
                    setCurrentStep(2);
                } else {
                    alert('No data found in the file.');
                }
            };
            reader.readAsArrayBuffer(selectedFile);
        }
    };

    const autoMapHeaders = (fileHeaders) => {
        const lowerHeaders = fileHeaders.map(h => h.toLowerCase().replace(/[^a-z0-9]/g, ''));
        // Start from a clean slate so uploading a second file never keeps the first file's columns
        const newMapping = { firstName: '', lastName: '', countryCode: '', phone: '', email: '' };

        fileHeaders.forEach((header, index) => {
            const clean = lowerHeaders[index];
            if (clean === 'fname' || (clean.includes('first') && clean.includes('name'))) newMapping.firstName = header;
            else if (clean === 'lname' || clean === 'surname' || (clean.includes('last') && clean.includes('name'))) newMapping.lastName = header;
            else if ((clean === 'name' || clean === 'fullname') && !newMapping.firstName) newMapping.firstName = header;
            else if (clean.includes('country') || clean.includes('dialcode') || clean === 'cc') newMapping.countryCode = header;
            else if (clean.includes('phone') || clean.includes('mobile') || clean.includes('number') || clean.includes('whatsapp')) newMapping.phone = header;
            else if (clean.includes('email') || clean === 'mail') newMapping.email = header;
        });

        setMapping(newMapping);
    };

    const handleUpload = async () => {
        if (!mapping.phone) {
            alert('Please choose which column contains the phone number.');
            return;
        }
        const fallbackCode = defaultCountryCode.replace(/[^0-9]/g, '');
        if (!mapping.countryCode && !fallbackCode) {
            alert('Please enter a default country code.');
            return;
        }

        setIsUploading(true);
        setCurrentStep(4);
        try {
            const token = user?.token || localStorage.getItem('token');
            const contactsPayload = parsedData.map(row => {
                const digits = String(row[mapping.phone] || '').replace(/[^0-9]/g, '');
                let countryCode = mapping.countryCode ? String(row[mapping.countryCode] || '').replace(/[^0-9]/g, '') : '';
                let phone = digits;
                // No country column: a number longer than 10 digits already carries its country code
                if (!countryCode) {
                    if (digits.length > 10) {
                        countryCode = digits.slice(0, digits.length - 10);
                        phone = digits.slice(-10);
                    } else {
                        countryCode = fallbackCode;
                    }
                }
                return {
                    firstName: (mapping.firstName ? String(row[mapping.firstName] || '').trim() : '') || `Contact ${phone.slice(-4)}`,
                    lastName: mapping.lastName ? String(row[mapping.lastName] || '').trim() : '',
                    countryCode,
                    phone,
                    email: mapping.email ? String(row[mapping.email] || '').trim() : ''
                };
            }).filter(c => c.countryCode && c.phone);

            if (contactsPayload.length === 0) {
                alert('No valid contacts to upload after filtering mapped columns.');
                setCurrentStep(3);
                setIsUploading(false);
                return;
            }

            const res = await fetch(`${API_URL}/contacts/bulk`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ contacts: contactsPayload })
            });

            const data = await res.json();
            if (res.ok) {
                setUploadResults({
                    count: data.addedCount || contactsPayload.length,
                    contacts: contactsPayload
                });
                setUploadStatus(`Success! ${data.addedCount || contactsPayload.length} contacts saved successfully.`);
                setCurrentStep(5);
            } else {
                alert(`Upload failed: ${data.message}`);
                setCurrentStep(3); 
            }
        } catch (error) {
            console.error('Upload Error:', error);
            alert('An error occurred during upload.');
            setCurrentStep(3);
        } finally {
            setIsUploading(false);
        }
    };

    const buttonStyle = (primary) => ({
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        padding: '10px 24px',
        borderRadius: '6px',
        backgroundColor: primary ? '#3B82F6' : '#FFFFFF',
        color: primary ? '#FFFFFF' : '#64748B',
        border: primary ? 'none' : '1px solid #E2E8F0',
        fontSize: '14px',
        fontWeight: '600',
        cursor: 'pointer',
        textTransform: 'uppercase',
        transition: 'all 0.2s',
        boxShadow: primary ? '0 4px 6px -1px rgba(59, 130, 246, 0.3)' : 'none'
    });

    return (
        <div style={{ backgroundColor: '#FFFFFF', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Header />

            <div style={{ display: 'flex', flex: 1 }}>
                <Sidebar />

                <main style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
                    <div style={{ padding: '40px 60px' }}>
                        <h1 style={{ fontSize: '2rem', fontWeight: '700', color: '#1E293B', marginBottom: '24px' }}>Bulk Upload</h1>

                        <div style={{ borderTop: '1px solid #F1F5F9', paddingTop: '30px' }}>
                            {/* Stepper */}
                            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '50px', gap: '8px' }}>
                                {steps.map((step, index) => {
                                    const isActive = step.number === currentStep;
                                    const isCompleted = step.number < currentStep;
                                    return (
                                        <React.Fragment key={step.number}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                <div style={{
                                                    width: '28px',
                                                    height: '28px',
                                                    borderRadius: '50%',
                                                    backgroundColor: isActive ? '#3B82F6' : (isCompleted ? '#10B981' : '#E2E8F0'),
                                                    color: (isActive || isCompleted) ? '#FFFFFF' : '#64748B',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    fontSize: '13px',
                                                    fontWeight: '600'
                                                }}>
                                                    {isCompleted ? <CheckCircle size={16} /> : step.number}
                                                </div>
                                                <span style={{
                                                    fontSize: '14px',
                                                    fontWeight: isActive ? '600' : '500',
                                                    color: isActive ? '#1E293B' : '#64748B'
                                                }}>
                                                    {step.label}
                                                </span>
                                            </div>
                                            {index < steps.length - 1 && (
                                                <div style={{ width: '40px', height: '2px', backgroundColor: isCompleted ? '#10B981' : '#E2E8F0', margin: '0 8px' }}></div>
                                            )}
                                        </React.Fragment>
                                    );
                                })}
                            </div>

                            <div style={{ maxWidth: '900px' }}>
                                {/* Step 1: Select File */}
                                {currentStep === 1 && (
                                    <>
                                        <div
                                            onClick={() => fileInputRef.current?.click()}
                                            style={{
                                                border: '2px dashed #3B82F6',
                                                borderRadius: '12px',
                                                backgroundColor: selectedFile ? '#EFF6FF' : '#F8FAFC',
                                                padding: '60px',
                                                textAlign: 'center',
                                                cursor: 'pointer',
                                                transition: 'all 0.2s',
                                                marginBottom: '30px'
                                            }}
                                        >
                                            <input
                                                type="file"
                                                ref={fileInputRef}
                                                style={{ display: 'none' }}
                                                accept=".csv, .tsv, .xls, .xlsx"
                                                onChange={(e) => {
                                                    if (e.target.files && e.target.files[0]) {
                                                        setSelectedFile(e.target.files[0]);
                                                    }
                                                }}
                                            />
                                            <div style={{ color: selectedFile ? '#3B82F6' : '#94A3B8', marginBottom: '16px' }}>
                                                {selectedFile ? <FileCode size={48} /> : <CloudUpload size={48} />}
                                            </div>
                                            <div style={{ fontSize: '18px', color: '#1E293B', marginBottom: '8px', fontWeight: '500' }}>
                                                {selectedFile ? (
                                                    <strong>{selectedFile.name}</strong>
                                                ) : (
                                                    <>Drag & Drop or <span style={{ color: '#3B82F6', textDecoration: 'underline' }}>Choose file</span> to upload</>
                                                )}
                                            </div>
                                            <div style={{ fontSize: '13px', color: '#64748B' }}>
                                                {selectedFile ? `${(selectedFile.size / 1024).toFixed(1)} KB` : 'Max: 5MB | Formats: CSV, TSV, XLS, XLSX'}
                                            </div>
                                            {selectedFile && (
                                                <div
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setSelectedFile(null);
                                                    }}
                                                    style={{ color: '#EF4444', fontSize: '14px', marginTop: '16px', fontWeight: '600' }}
                                                >
                                                    Remove File
                                                </div>
                                            )}
                                        </div>

                                        <div style={{ display: 'flex', alignItems: 'center', color: '#94A3B8', fontSize: '13px', margin: '30px 0' }}>
                                            <div style={{ flex: 1, height: '1px', backgroundColor: '#E2E8F0' }}></div>
                                            <span style={{ padding: '0 15px', fontWeight: 'bold' }}>OR</span>
                                            <div style={{ flex: 1, height: '1px', backgroundColor: '#E2E8F0' }}></div>
                                        </div>

                                        <div style={{ marginBottom: '40px' }}>
                                            <h3 style={{ fontSize: '15px', fontWeight: '600', color: '#1E293B', marginBottom: '16px' }}>From Google Sheets</h3>
                                            <input
                                                type="text"
                                                placeholder="Paste your Google Sheets URL here"
                                                disabled
                                                title="Feature coming soon"
                                                style={{
                                                    width: '100%',
                                                    padding: '14px 16px',
                                                    borderRadius: '8px',
                                                    border: '1px solid #E2E8F0',
                                                    fontSize: '14px',
                                                    color: '#1E293B',
                                                    outline: 'none',
                                                    backgroundColor: '#F8FAFC'
                                                }}
                                            />
                                        </div>

                                        <div style={{ display: 'flex', gap: '16px' }}>
                                            <button 
                                                style={buttonStyle(selectedFile ? true : false)} 
                                                onClick={handleFileProcess}
                                                disabled={!selectedFile}
                                            >
                                                Next <ChevronRight size={16} />
                                            </button>
                                        </div>
                                    </>
                                )}

                                {/* Step 2: Review Data */}
                                {currentStep === 2 && (
                                    <>
                                        <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#1E293B', marginBottom: '16px' }}>
                                            Data Preview ({parsedData.length} records found)
                                        </h3>
                                        <div style={{ overflowX: 'auto', border: '1px solid #E2E8F0', borderRadius: '8px', marginBottom: '30px' }}>
                                            <table style={{ minWidth: '100%', borderCollapse: 'collapse' }}>
                                                <thead>
                                                    <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                                                        {headers.map((hdr, i) => (
                                                            <th key={i} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '13px', color: '#475569', fontWeight: '600' }}>
                                                                {hdr}
                                                            </th>
                                                        ))}
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {parsedData.slice(0, 5).map((row, rowIndex) => (
                                                        <tr key={rowIndex} style={{ borderBottom: '1px solid #F1F5F9' }}>
                                                            {headers.map((hdr, colIndex) => (
                                                                <td key={colIndex} style={{ padding: '12px 16px', fontSize: '14px', color: '#1E293B' }}>
                                                                    {row[hdr] || '-'}
                                                                </td>
                                                            ))}
                                                        </tr>
                                                    ))}
                                                    {parsedData.length > 5 && (
                                                        <tr>
                                                            <td colSpan={headers.length} style={{ padding: '12px 16px', textAlign: 'center', fontSize: '13px', color: '#64748B', backgroundColor: '#F8FAFC' }}>
                                                                ... and {parsedData.length - 5} more rows
                                                            </td>
                                                        </tr>
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>

                                        <div style={{ display: 'flex', gap: '16px' }}>
                                            <button style={buttonStyle(false)} onClick={() => setCurrentStep(1)}>
                                                <ChevronLeft size={16} /> Back
                                            </button>
                                            <button style={buttonStyle(true)} onClick={() => setCurrentStep(3)}>
                                                Map Data <ChevronRight size={16} />
                                            </button>
                                        </div>
                                    </>
                                )}

                                {/* Step 3: Map Data */}
                                {currentStep === 3 && (
                                    <>
                                        <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#1E293B', marginBottom: '8px' }}>
                                            Check Detected Columns
                                        </h3>
                                        <p style={{ color: '#64748B', fontSize: '14px', marginBottom: '24px' }}>
                                            We detect the name, country code and email columns from your file automatically. Only the phone number column needs your confirmation.
                                        </p>

                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '40px' }}>
                                            {/* Phone: the one field the user confirms */}
                                            <div style={{ display: 'flex', alignItems: 'center' }}>
                                                <div style={{ width: '200px' }}>
                                                    <span style={{ fontSize: '14px', color: '#334155', fontWeight: '500' }}>
                                                        Phone Number<span style={{ color: '#EF4444', marginLeft: '4px' }}>*</span>
                                                    </span>
                                                </div>
                                                <div style={{ flex: 1 }}>
                                                    <select
                                                        value={mapping.phone || ''}
                                                        onChange={(e) => setMapping({ ...mapping, phone: e.target.value })}
                                                        style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '14px', color: '#0F172A', outline: 'none' }}
                                                    >
                                                        <option value="">-- Select the phone column --</option>
                                                        {headers.map((hdr, i) => (
                                                            <option value={hdr} key={i}>{hdr}</option>
                                                        ))}
                                                    </select>
                                                </div>
                                            </div>

                                            {/* Auto-detected, read-only */}
                                            {[
                                                { label: 'First Name', stateKey: 'firstName', missing: 'Not found, will be named "Contact" + last 4 digits' },
                                                { label: 'Last Name', stateKey: 'lastName', missing: 'Not found, left empty' },
                                                { label: 'Country Code', stateKey: 'countryCode', missing: null },
                                                { label: 'Email', stateKey: 'email', missing: 'Not found, left empty' },
                                            ].map(field => (
                                                <div key={field.stateKey} style={{ display: 'flex', alignItems: 'center' }}>
                                                    <div style={{ width: '200px' }}>
                                                        <span style={{ fontSize: '14px', color: '#334155', fontWeight: '500' }}>{field.label}</span>
                                                    </div>
                                                    <div style={{ flex: 1, fontSize: '14px' }}>
                                                        {mapping[field.stateKey] ? (
                                                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: '#DCFCE7', color: '#166534', padding: '6px 12px', borderRadius: '999px', fontWeight: '600' }}>
                                                                <CheckCircle size={14} /> Detected: {mapping[field.stateKey]}
                                                            </span>
                                                        ) : field.stateKey === 'countryCode' ? (
                                                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: '#64748B' }}>
                                                                Not found. Numbers with more than 10 digits keep their own code; others use +
                                                                <input
                                                                    value={defaultCountryCode}
                                                                    onChange={(e) => setDefaultCountryCode(e.target.value.replace(/[^0-9]/g, '').slice(0, 4))}
                                                                    aria-label="Default country code"
                                                                    style={{ width: '70px', padding: '6px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', outline: 'none' }}
                                                                />
                                                            </span>
                                                        ) : (
                                                            <span style={{ color: '#94A3B8' }}>{field.missing}</span>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>

                                        <div style={{ display: 'flex', gap: '16px' }}>
                                            <button style={buttonStyle(false)} onClick={() => setCurrentStep(2)}>
                                                <ChevronLeft size={16} /> Back
                                            </button>
                                            <button style={buttonStyle(true)} onClick={handleUpload}>
                                                Start Upload <CloudUpload size={16} />
                                            </button>
                                        </div>
                                    </>
                                )}

                                {/* Step 4: Upload Data */}
                                {currentStep === 4 && (
                                    <div style={{ textAlign: 'center', padding: '60px 0' }}>
                                        <div style={{ 
                                            width: '64px', height: '64px', borderRadius: '50%', 
                                            border: '4px solid #DBEAFE', borderTopColor: '#3B82F6', 
                                            margin: '0 auto 20px', animation: 'spin 1s linear infinite'
                                        }} />
                                        <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#1E293B', marginBottom: '8px' }}>
                                            Uploading Contacts...
                                        </h3>
                                        <p style={{ color: '#64748B', fontSize: '15px' }}>
                                            Please wait while we process {parsedData.length} rows. Do not close this page.
                                        </p>
                                        <style>{`
                                            @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
                                        `}</style>
                                    </div>
                                )}

                                {/* Step 5: Send Message (Done) */}
                                {currentStep === 5 && (
                                    <div style={{ textAlign: 'center', padding: '60px 0' }}>
                                        <div style={{ 
                                            width: '80px', height: '80px', borderRadius: '50%', 
                                            backgroundColor: '#D1FAE5', color: '#10B981',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            margin: '0 auto 20px'
                                        }}>
                                            <CheckCircle size={40} />
                                        </div>
                                        <h3 style={{ fontSize: '24px', fontWeight: '700', color: '#1E293B', marginBottom: '12px' }}>
                                            Upload Completed!
                                        </h3>
                                        <p style={{ color: '#475569', fontSize: '16px', marginBottom: '32px' }}>
                                            {uploadStatus}
                                        </p>

                                        <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
                                            <button style={buttonStyle(false)} onClick={() => navigate('/contacts')}>
                                                View Saved Contacts
                                            </button>
                                            <button 
                                                style={buttonStyle(true)} 
                                                onClick={() => {
                                                    const recipientNumbers = uploadResults?.contacts?.map(c => `${c.countryCode}${c.phone}`) || [];
                                                    navigate('/tools/bulk-sender', { state: { recipients: recipientNumbers } });
                                                }}
                                            >
                                                Go to Bulk Sender <Share2 size={16} />
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </main>
            </div>

            <Footer />
        </div>
    );
};

export default BulkUpload;

