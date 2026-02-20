import { useEffect, useState } from 'react';
import { useAppDispatch } from '../../app/hooks';
import { updateDrug } from '../../features/drugs/drugsSlice';
import Button from '../../components/common/Button.tsx';
import Input from '../../components/common/Input.tsx';
import Modal from '../../components/common/Modal.tsx';
import { useToast } from '../../components/common/ToastProvider.tsx';

interface Drug {
    id: string;
    name: string;
    dosageForm: string;
    strength: string;
    batchCode: string;
    sellingPrice: number;
    reorderLevel: number;
}

interface DrugEditModalProps {
    isOpen: boolean;
    onClose: () => void;
    drug: Drug | null;
}

export default function DrugEditModal({ isOpen, onClose, drug }: DrugEditModalProps) {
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

    useEffect(() => {
        if (drug) {
            setFormData({
                name: drug.name,
                dosageForm: drug.dosageForm,
                strength: drug.strength,
                batchCode: drug.batchCode,
                sellingPrice: Number(drug.sellingPrice) || 0,
                reorderLevel: Number(drug.reorderLevel) || 0,
            });
        }
    }, [drug]);

    const handleInputChange = (field: string, value: string | number) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
    };

    const handleEditDrug = async () => {
        if (!drug) return;

        if (!formData.name || !formData.dosageForm || !formData.strength || !formData.batchCode) {
            showToast('error', 'Please fill in all required fields');
            return;
        }

        try {
            await dispatch(updateDrug({ id: drug.id, ...formData })).unwrap();
            showToast('success', 'Drug updated successfully!');
            onClose();
        } catch (error) {
            showToast('error', 'Failed to update drug');
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Edit Drug" size="lg">
            <div className="space-y-6">

                <div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                        <Input
                            label="Drug Name *"
                            placeholder="Enter drug name"
                            value={formData.name}
                            onChange={(e) => handleInputChange('name', e.target.value)}
                        />
                        <Input
                            label="Dosage Form *"
                            placeholder="e.g., Tablet, Syrup, Capsule"
                            value={formData.dosageForm}
                            onChange={(e) => handleInputChange('dosageForm', e.target.value)}
                        />
                        <Input
                            label="Strength *"
                            placeholder="e.g., 500mg, 10ml"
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

                <div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
                        <Input
                            label="Selling Price"
                            type="number"
                            placeholder="0.00"
                            value={formData.sellingPrice}
                            onChange={(e) => handleInputChange('sellingPrice', parseFloat(e.target.value) || 0)}
                        />
                        <Input
                            label="Reorder Level"
                            type="number"
                            placeholder="0"
                            value={formData.reorderLevel}
                            onChange={(e) => handleInputChange('reorderLevel', parseInt(e.target.value) || 0)}
                        />
                    </div>
                </div>
        <div className="flex justify-end gap-3 pt-6 border-t border-gray-200/50">
                    <Button variant="secondary" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button variant="success" onClick={handleEditDrug}>
                        Update Drug
                    </Button>
                </div>
            </div>
        </Modal>
    );
}