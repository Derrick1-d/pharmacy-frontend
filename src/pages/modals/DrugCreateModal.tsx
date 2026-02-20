import { useState } from 'react';
import { useAppDispatch } from '../../app/hooks';
import { addDrug } from '../../features/drugs/drugsSlice';
import Button from '../../components/common/Button.tsx';
import Input from '../../components/common/Input.tsx';
import Modal from '../../components/common/Modal.tsx';
import { useToast } from '../../components/common/ToastProvider.tsx';

interface DrugCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function DrugCreateModal({ isOpen, onClose }: DrugCreateModalProps) {
  const dispatch = useAppDispatch();
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    name: '',
    dosageForm: '',
    strength: '',
    batchCode: '',
    sellingPrice: 0,
    reorderLevel: 0,
  });

  const resetForm = () => {
    setFormData({
      name: '',
      dosageForm: '',
      strength: '',
      batchCode: '',
      sellingPrice: 0,
      reorderLevel: 0,
    });
  };

  const handleInputChange = (field: string, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleAddDrug = async () => {
    if (!formData.name || !formData.dosageForm || !formData.strength || !formData.batchCode) {
      showToast('error', 'Please fill in all required fields');
      return;
    }

    try {
      await dispatch(addDrug(formData)).unwrap();
      showToast('success', 'Drug added successfully!');
      onClose();
      resetForm();
    } catch (error) {
      showToast('error', 'Failed to add drug');
    }
  };

  const handleClose = () => {
    onClose();
    resetForm();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Add New Drug" size="lg">
      <div className="space-y-6">

        {/* Basic Info */}
        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-3">
            Basic Information
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Drug Name *"
              placeholder="Enter drug name"
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
            />

            <Input
              label="Dosage Form *"
              placeholder="Tablet, Syrup, Capsule"
              value={formData.dosageForm}
              onChange={(e) => handleInputChange('dosageForm', e.target.value)}
            />

            <Input
              label="Strength *"
              placeholder="500mg, 10ml"
              value={formData.strength}
              onChange={(e) => handleInputChange('strength', e.target.value)}
            />

            <Input
              label="Batch Code *"
              placeholder="Enter batch code"
              value={formData.batchCode}
              onChange={(e) => handleInputChange('batchCode', e.target.value)}
            />
          </div>
        </div>

        {/* Pricing & Inventory */}
        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-3">
            Pricing & Inventory
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Selling Price (₵)"
              type="number"
              placeholder="0.00"
              value={formData.sellingPrice}
              onChange={(e) =>
                handleInputChange('sellingPrice', parseFloat(e.target.value) || 0)
              }
            />

            <Input
              label="Reorder Level"
              type="number"
              placeholder="0"
              value={formData.reorderLevel}
              onChange={(e) =>
                handleInputChange('reorderLevel', parseInt(e.target.value) || 0)
              }
            />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex justify-end gap-3 pt-6 border-t border-gray-200/50">
          <Button variant="secondary" onClick={handleClose}>
            Cancel
          </Button>
          <Button variant="success" onClick={handleAddDrug}>
            Add Drug
          </Button>
        </div>

      </div>
    </Modal>
  );
}
