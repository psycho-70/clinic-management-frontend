'use client';

import { useState, useEffect } from 'react';
import { X, Loader2, AlertCircle } from 'lucide-react';
import { patientAPI } from '@/lib/api';

interface Patient {
  id?: string;
  idCard: string;
  name: string;
  charges?: number;
  type?: 'child' | 'man' | 'woman';
  dateOfBirth?: string;
}

interface PatientFormProps {
  patient?: Patient | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function PatientForm({
  patient,
  isOpen,
  onClose,
  onSuccess,
}: PatientFormProps) {
  const [formData, setFormData] = useState<Patient>({
    idCard: '',
    name: '',
    charges: 0,
    type: undefined,
    dateOfBirth: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (patient) {
      setFormData({
        idCard: patient.idCard || '',
        name: patient.name || '',
        charges: patient.charges || 0,
        type: patient.type,
        dateOfBirth: patient.dateOfBirth || '',
      });
    } else {
      setFormData({
        idCard: '',
        name: '',
        charges: 0,
        type: undefined,
        dateOfBirth: '',
      });
    }
    setErrors({});
    setError('');
  }, [patient, isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'charges' ? parseFloat(value) || 0 : value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    setError('');
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.idCard.trim()) {
      newErrors.idCard = 'ID Card is required';
    }
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }
    if (formData.charges !== undefined && formData.charges < 0) {
      newErrors.charges = 'Charges must be positive';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    setError('');

    try {
      if (patient?.id) {
        // Update existing patient
        await patientAPI.update(patient.id, {
          name: formData.name,
          charges: formData.charges,
          type: formData.type,
          dateOfBirth: formData.dateOfBirth || undefined,
        });
      } else {
        // Create new patient
        await patientAPI.create({
          idCard: formData.idCard,
          name: formData.name,
          charges: formData.charges,
          type: formData.type,
          dateOfBirth: formData.dateOfBirth || undefined,
        });
      }
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to save patient');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-800">
            {patient?.id ? 'Edit Patient' : 'Add New Patient'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <X className="h-5 w-5 text-gray-600" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center space-x-3">
              <AlertCircle className="h-5 w-5 text-red-600" />
              <p className="text-red-800 text-sm">{error}</p>
            </div>
          )}

          {/* ID Card */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              ID Card {!patient?.id && <span className="text-red-500">*</span>}
            </label>
            <input
              type="text"
              name="idCard"
              value={formData.idCard}
              onChange={handleChange}
              disabled={!!patient?.id}
              className={`w-full px-4 py-2 border text-black rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 ${
                errors.idCard ? 'border-red-300' : 'border-gray-300'
              } ${patient?.id ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
              placeholder="Enter ID card number"
            />
            {errors.idCard && (
              <p className="mt-1 text-sm text-red-600">{errors.idCard}</p>
            )}
          </div>

          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={`w-full px-4 py-2 border text-black rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 ${
                errors.name ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="Enter patient name"
            />
            {errors.name && (
              <p className="mt-1 text-sm text-red-600">{errors.name}</p>
            )}
          </div>

          {/* Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Type
            </label>
            <select
              name="type"
              value={formData.type || ''}
              onChange={handleChange}
              className={`w-full px-4 py-2 border text-black rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 ${
                errors.type ? 'border-red-300' : 'border-gray-300'
              }`}
            >
              <option value="">Select type</option>
              <option value="child">Child</option>
              <option value="man">Man</option>
              <option value="woman">Woman</option>
            </select>
            {errors.type && (
              <p className="mt-1 text-sm text-red-600">{errors.type}</p>
            )}
          </div>

          {/* Date of Birth */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date of Birth
            </label>
            <input
              type="date"
              name="dateOfBirth"
              value={formData.dateOfBirth || ''}
              onChange={handleChange}
              max={new Date().toISOString().split('T')[0]}
              className={`w-full px-4 py-2 border text-black rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 ${
                errors.dateOfBirth ? 'border-red-300' : 'border-gray-300'
              }`}
            />
            {errors.dateOfBirth && (
              <p className="mt-1 text-sm text-red-600">{errors.dateOfBirth}</p>
            )}
          </div>

          {/* Charges */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Default Charges
            </label>
            <input
              type="number"
              name="charges"
              value={formData.charges}
              onChange={handleChange}
              min="0"
              step="0.01"
              className={`w-full px-4 py-2 border text-black  rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 ${
                errors.charges ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="0.00"
            />
            {errors.charges && (
              <p className="mt-1 text-sm text-red-600">{errors.charges}</p>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-gradient-to-r from-teal-500 to-blue-500 text-white rounded-xl hover:from-teal-600 hover:to-blue-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{patient?.id ? 'Update' : 'Create'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

