'use client';

import { useState, useEffect } from 'react';
import {
  X,
  Loader2,
  AlertCircle,
  Plus,
  CheckCircle,
  Clock,
  DollarSign,
  Calendar,
  FileText,
} from 'lucide-react';
import { patientAPI, visitAPI } from '@/lib/api';

interface Visit {
  id: string;
  visitNumber: number;
  isFreeVisit: boolean;
  charges: number;
  paid: boolean;
  notes: string;
  createdAt: string;
}

interface Patient {
  id: string;
  idCard: string;
  name: string;
  charges: number;
  visitCount: number;
  type?: 'child' | 'man' | 'woman';
  dateOfBirth?: string;
}

interface PatientDetailsProps {
  patientId: string | null;
  isOpen: boolean;
  onClose: () => void;
  onRefresh: () => void;
}

export default function PatientDetails({
  patientId,
  isOpen,
  onClose,
  onRefresh,
}: PatientDetailsProps) {
  const [patient, setPatient] = useState<Patient | null>(null);
  const [visits, setVisits] = useState<Visit[]>([]);
  const [remainingFreeVisits, setRemainingFreeVisits] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showVisitForm, setShowVisitForm] = useState(false);
  const [visitFormData, setVisitFormData] = useState({
    notes: '',
    charges: 0,
  });
  const [submittingVisit, setSubmittingVisit] = useState(false);

  useEffect(() => {
    if (isOpen && patientId) {
      fetchPatientDetails();
    }
  }, [isOpen, patientId]);

  const fetchPatientDetails = async () => {
    if (!patientId) return;
    setLoading(true);
    setError('');
    try {
      const data = await patientAPI.getById(patientId);
      setPatient(data.patient);
      setVisits(data.visits || []);
      setRemainingFreeVisits(data.remainingFreeVisits || 0);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch patient details');
    } finally {
      setLoading(false);
    }
  };

  const handleRecordVisit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientId) return;

    // Check if visit limit is reached
    if (patient && patient.visitCount >= 3) {
      alert('Maximum visit limit reached (3 visits). Cannot record more visits.');
      return;
    }

    setSubmittingVisit(true);
    try {
      await visitAPI.record(patientId, visitFormData);
      setShowVisitForm(false);
      setVisitFormData({ notes: '', charges: 0 });
      fetchPatientDetails();
      onRefresh();
    } catch (err: any) {
      alert(err.message || 'Failed to record visit');
    } finally {
      setSubmittingVisit(false);
    }
  };

  const handleMarkPaid = async (visitId: string) => {
    try {
      await visitAPI.markPaid(visitId);
      fetchPatientDetails();
    } catch (err: any) {
      alert(err.message || 'Failed to mark visit as paid');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl my-8">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Patient Details</h2>
            {patient && (
              <p className="text-gray-600 mt-1">
                {patient.name} - {patient.idCard}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <X className="h-5 w-5 text-gray-600" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-teal-500" />
            </div>
          ) : error ? (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center space-x-3">
              <AlertCircle className="h-5 w-5 text-red-600" />
              <p className="text-red-800">{error}</p>
            </div>
          ) : patient ? (
            <div className="space-y-6">
              {/* Patient Info */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-gradient-to-br from-teal-50 to-blue-50 rounded-xl p-4">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-teal-500 rounded-lg">
                      <FileText className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Total Visits</p>
                      <p className="text-2xl font-bold text-gray-800">
                        {patient.visitCount || 0}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-green-500 rounded-lg">
                      <CheckCircle className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Free Visits Left</p>
                      <p className="text-2xl font-bold text-gray-800">
                        {remainingFreeVisits}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-4">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-blue-500 rounded-lg">
                      <DollarSign className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Default Charges</p>
                      <p className="text-2xl font-bold text-gray-800">
                        ${patient.charges || 0}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Record Visit Button */}
              <div className="flex justify-end items-center space-x-3">
                {patient.visitCount >= 3 && (
                  <p className="text-sm text-red-600 font-medium">
                    Maximum visit limit reached (3 visits)
                  </p>
                )}
                <button
                  onClick={() => setShowVisitForm(!showVisitForm)}
                  disabled={patient.visitCount >= 3}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-xl transition-all duration-200 ${
                    patient.visitCount >= 3
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-gradient-to-r from-teal-500 to-blue-500 text-white hover:from-teal-600 hover:to-blue-600'
                  }`}
                >
                  <Plus className="h-5 w-5" />
                  <span>Record Visit</span>
                </button>
              </div>

              {/* Visit Form */}
              {showVisitForm && patient.visitCount < 3 && (
                <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                  <h3 className="font-semibold text-gray-800 mb-4">Record New Visit</h3>
                  <form onSubmit={handleRecordVisit} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Notes
                      </label>
                      <textarea
                        value={visitFormData.notes}
                        onChange={(e) =>
                          setVisitFormData({ ...visitFormData, notes: e.target.value })
                        }
                        className="w-full text-black px-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                        rows={3}
                        placeholder="Visit notes..."
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Charges (if not free visit)
                      </label>
                      <input
                        type="number"
                        value={visitFormData.charges}
                        onChange={(e) =>
                          setVisitFormData({
                            ...visitFormData,
                            charges: parseFloat(e.target.value) || 0,
                          })
                        }
                        min="0"
                        step="0.01"
                        className="w-full text-black px-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                        placeholder="0.00"
                      />
                    </div>
                    <div className="flex items-center justify-end space-x-3">
                      <button
                        type="button"
                        onClick={() => {
                          setShowVisitForm(false);
                          setVisitFormData({ notes: '', charges: 0 });
                        }}
                        className="px-4 py-2 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={submittingVisit}
                        className="px-4 py-2 bg-teal-500 text-white rounded-xl hover:bg-teal-600 disabled:opacity-50 flex items-center space-x-2"
                      >
                        {submittingVisit && (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        )}
                        <span>Record Visit</span>
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Visits List */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Visit History</h3>
                {visits.length === 0 ? (
                  <div className="text-center py-8 bg-gray-50 rounded-xl">
                    <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-600">No visits recorded yet</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {visits.map((visit) => (
                      <div
                        key={visit.id}
                        className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-2">
                              <span className="px-3 py-1 bg-teal-100 text-teal-800 rounded-full text-sm font-medium">
                                Visit #{visit.visitNumber}
                              </span>
                              {visit.isFreeVisit && (
                                <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                                  Free Visit
                                </span>
                              )}
                              <span
                                className={`px-3 py-1 rounded-full text-sm font-medium ${
                                  visit.paid
                                    ? 'bg-green-100 text-green-800'
                                    : 'bg-yellow-100 text-yellow-800'
                                }`}
                              >
                                {visit.paid ? (
                                  <span className="flex items-center space-x-1">
                                    <CheckCircle className="h-3 w-3" />
                                    <span>Paid</span>
                                  </span>
                                ) : (
                                  <span className="flex items-center space-x-1">
                                    <Clock className="h-3 w-3" />
                                    <span>Unpaid</span>
                                  </span>
                                )}
                              </span>
                            </div>
                            <p className="text-gray-600 mb-2">{visit.notes || 'No notes'}</p>
                            <div className="flex items-center space-x-4 text-sm text-gray-500">
                              <span>Charges: ${visit.charges}</span>
                              <span>{formatDate(visit.createdAt)}</span>
                            </div>
                          </div>
                          {!visit.paid && !visit.isFreeVisit && (
                            <button
                              onClick={() => handleMarkPaid(visit.id)}
                              className="ml-4 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm"
                            >
                              Mark Paid
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

