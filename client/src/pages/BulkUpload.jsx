import React, { useRef, useState } from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import { CloudUpload, ChevronRight, FileCode } from 'lucide-react';

const BulkUpload = () => {
    const fileInputRef = useRef(null);
    const [selectedFile, setSelectedFile] = useState(null);

    const steps = [
        { number: 1, label: 'Select File', active: true },
        { number: 2, label: 'Review Data', active: false },
        { number: 3, label: 'Map Data', active: false },
        { number: 4, label: 'Upload Data', active: false },
        { number: 5, label: 'Send Message', active: false },
    ];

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
                                {steps.map((step, index) => (
                                    <React.Fragment key={step.number}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            <div style={{
                                                width: '28px',
                                                height: '28px',
                                                borderRadius: '50%',
                                                backgroundColor: step.active ? '#3B82F6' : '#94A3B8',
                                                color: '#FFFFFF',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                fontSize: '13px',
                                                fontWeight: '600'
                                            }}>
                                                {step.number}
                                            </div>
                                            <span style={{
                                                fontSize: '14px',
                                                fontWeight: step.active ? '600' : '500',
                                                color: step.active ? '#1E293B' : '#64748B'
                                            }}>
                                                {step.label}
                                            </span>
                                        </div>
                                        {index < steps.length - 1 && (
                                            <div style={{ width: '40px', height: '1px', backgroundColor: '#E2E8F0', margin: '0 8px' }}></div>
                                        )}
                                    </React.Fragment>
                                ))}
                            </div>

                            {/* Upload Area */}
                            <div
                                onClick={() => fileInputRef.current?.click()}
                                style={{
                                    border: '1px dashed #3B82F6',
                                    borderRadius: '12px',
                                    backgroundColor: selectedFile ? '#F8FAFC' : '#FFFFFF',
                                    padding: '60px',
                                    textAlign: 'center',
                                    maxWidth: '700px',
                                    marginBottom: '30px',
                                    position: 'relative',
                                    cursor: 'pointer'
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
                                <div style={{ fontSize: '16px', color: '#1E293B', marginBottom: '8px' }}>
                                    {selectedFile ? (
                                        <strong>{selectedFile.name}</strong>
                                    ) : (
                                        <>Drag & Drop or <span style={{ color: '#3B82F6', textDecoration: 'underline' }}>Choose file</span> to upload</>
                                    )}
                                </div>
                                <div style={{ fontSize: '12px', color: '#94A3B8' }}>
                                    {selectedFile ? `${(selectedFile.size / 1024).toFixed(1)} KB` : 'Max: 200KB | Formats: CSV, TSV, XLS, XLSX'}
                                </div>
                                {selectedFile && (
                                    <div
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setSelectedFile(null);
                                        }}
                                        style={{ color: '#EF4444', fontSize: '13px', marginTop: '12px', fontWeight: '500' }}
                                    >
                                        Remove File
                                    </div>
                                )}
                            </div>

                            {/* Separator */}
                            <div style={{ display: 'flex', alignItems: 'center', color: '#94A3B8', fontSize: '13px', margin: '30px 0', maxWidth: '700px' }}>
                                <div style={{ flex: 1, height: '1px', backgroundColor: '#F1F5F9' }}></div>
                                <span style={{ padding: '0 15px' }}>OR</span>
                                <div style={{ flex: 1, height: '1px', backgroundColor: '#F1F5F9' }}></div>
                            </div>

                            {/* Google Sheets Input */}
                            <div style={{ maxWidth: '700px', marginBottom: '40px' }}>
                                <h3 style={{ fontSize: '15px', fontWeight: '600', color: '#1E293B', marginBottom: '16px' }}>From Google Sheets</h3>
                                <input
                                    type="text"
                                    placeholder="Paste your Google Sheets URL here"
                                    style={{
                                        width: '100%',
                                        padding: '12px 16px',
                                        borderRadius: '6px',
                                        border: '1px solid #E2E8F0',
                                        fontSize: '14px',
                                        color: '#1E293B',
                                        outline: 'none'
                                    }}
                                />
                            </div>

                            {/* Bottom Actions */}
                            <div style={{ maxWidth: '700px' }}>
                                <button style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    padding: '10px 24px',
                                    borderRadius: '6px',
                                    backgroundColor: selectedFile ? '#3B82F6' : '#E2E8F0',
                                    color: selectedFile ? '#FFFFFF' : '#64748B',
                                    border: 'none',
                                    fontSize: '14px',
                                    fontWeight: '600',
                                    cursor: selectedFile ? 'pointer' : 'not-allowed',
                                    textTransform: 'uppercase'
                                }}>
                                    Next <ChevronRight size={16} />
                                </button>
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
