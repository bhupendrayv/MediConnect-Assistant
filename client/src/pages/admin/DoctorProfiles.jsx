import React, { useEffect, useState } from 'react';
import Layout from '../../components/layout/Layout';
import api from '../../services/api';
import {
    Table,
    message,
    Modal,
    Form,
    Input,
    InputNumber,
    Switch,
    Button,
    Popconfirm,
    Tag,
    Upload,
} from 'antd';
import {
    FiPlus,
    FiEdit2,
    FiTrash2,
    FiSearch,
    FiUpload,
    FiUserCheck,
    FiArrowUp,
    FiArrowDown,
} from 'react-icons/fi';

const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024; // 2MB
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png'];

const DoctorProfiles = () => {
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);
    const [editingDoctor, setEditingDoctor] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [photoDataUrl, setPhotoDataUrl] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [form] = Form.useForm();

    const fetchDoctors = async () => {
        try {
            setLoading(true);
            const res = await api.get('/admin/doctor-profiles');
            setLoading(false);
            if (res.data.success) {
                setDoctors(res.data.data || []);
            } else {
                message.error(res.data.message || 'Failed to load doctor profiles');
            }
        } catch (error) {
            setLoading(false);
            console.error('Error fetching doctor profiles:', error);
            message.error(error.response?.data?.message || 'Error loading doctor profiles');
        }
    };

    useEffect(() => {
        fetchDoctors();
    }, []);

    const openCreateModal = () => {
        setEditingDoctor(null);
        setPhotoDataUrl('');
        form.resetFields();
        form.setFieldsValue({
            isActive: true,
            displayOrder: doctors.length + 1,
        });
        setModalOpen(true);
    };

    const openEditModal = (record) => {
        setEditingDoctor(record);
        setPhotoDataUrl(record.photo || '');
        form.setFieldsValue({
            fullName: record.fullName,
            specialty: record.specialty,
            yearsOfExperience: record.yearsOfExperience,
            displayOrder: record.displayOrder ?? 0,
            bio: record.bio || '',
            isActive: record.isActive,
        });
        setModalOpen(true);
    };

    const handlePhotoBeforeUpload = (file) => {
        if (!ALLOWED_TYPES.includes(file.type)) {
            message.error('Only JPG and PNG images are allowed.');
            return Upload.LIST_IGNORE;
        }
        if (file.size > MAX_FILE_SIZE_BYTES) {
            message.error('Image must be 2MB or smaller.');
            return Upload.LIST_IGNORE;
        }
        const reader = new FileReader();
        reader.onload = () => {
            setPhotoDataUrl(reader.result);
        };
        reader.readAsDataURL(file);
        return false; // Prevent automatic upload
    };

    const handleSave = async (values) => {
        if (!photoDataUrl) {
            message.error('Please upload a doctor photo (JPG/PNG, max 2MB).');
            return;
        }

        try {
            setSubmitting(true);
            const payload = {
                fullName: values.fullName.trim(),
                specialty: values.specialty.trim(),
                yearsOfExperience: Number(values.yearsOfExperience),
                displayOrder: values.displayOrder !== undefined && values.displayOrder !== null ? Number(values.displayOrder) : 0,
                bio: values.bio ? values.bio.trim() : '',
                isActive: values.isActive !== undefined ? Boolean(values.isActive) : true,
                photo: photoDataUrl,
            };

            const res = editingDoctor
                ? await api.put(`/admin/doctor-profiles/${editingDoctor._id}`, payload)
                : await api.post('/admin/doctor-profiles', payload);

            setSubmitting(false);

            if (res.data.success) {
                message.success(res.data.message || 'Doctor profile saved!');
                setModalOpen(false);
                form.resetFields();
                setPhotoDataUrl('');
                setEditingDoctor(null);
                fetchDoctors();
            } else {
                message.error(res.data.message || 'Failed to save doctor profile');
            }
        } catch (error) {
            setSubmitting(false);
            console.error('Error saving doctor profile:', error);
            message.error(error.response?.data?.message || 'Error saving doctor profile');
        }
    };

    const handleToggleActive = async (record) => {
        try {
            const res = await api.patch(`/admin/doctor-profiles/${record._id}/toggle`);
            if (res.data.success) {
                message.success(res.data.message);
                fetchDoctors();
            } else {
                message.error(res.data.message || 'Failed to toggle status');
            }
        } catch (error) {
            console.error('Toggle status error:', error);
            message.error(error.response?.data?.message || 'Failed to toggle status');
        }
    };

    const handleOrderChange = async (record, newOrder) => {
        try {
            const res = await api.put(`/admin/doctor-profiles/${record._id}`, {
                displayOrder: Number(newOrder),
            });
            if (res.data.success) {
                fetchDoctors();
            } else {
                message.error(res.data.message || 'Failed to update order');
            }
        } catch (error) {
            console.error('Order update error:', error);
            message.error('Failed to update display order');
        }
    };

    const handleDelete = async (id) => {
        try {
            const res = await api.delete(`/admin/doctor-profiles/${id}`);
            if (res.data.success) {
                message.success(res.data.message || 'Doctor deleted');
                fetchDoctors();
            } else {
                message.error(res.data.message || 'Failed to delete doctor');
            }
        } catch (error) {
            console.error('Delete doctor error:', error);
            message.error(error.response?.data?.message || 'Failed to delete doctor');
        }
    };

    const filteredDoctors = doctors.filter((doc) => {
        const q = searchTerm.trim().toLowerCase();
        if (!q) return true;
        return (
            doc.fullName?.toLowerCase().includes(q) ||
            doc.specialty?.toLowerCase().includes(q)
        );
    });

    const columns = [
        {
            title: 'Order',
            dataIndex: 'displayOrder',
            key: 'displayOrder',
            width: 120,
            render: (order, record) => (
                <div className="flex items-center gap-1.5">
                    <span className="font-bold text-slate-700 w-6 text-center">{order ?? 0}</span>
                    <button
                        type="button"
                        onClick={() => handleOrderChange(record, Math.max(0, (order ?? 0) - 1))}
                        className="p-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600"
                        title="Move up"
                    >
                        <FiArrowUp className="text-xs" />
                    </button>
                    <button
                        type="button"
                        onClick={() => handleOrderChange(record, (order ?? 0) + 1)}
                        className="p-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600"
                        title="Move down"
                    >
                        <FiArrowDown className="text-xs" />
                    </button>
                </div>
            ),
        },
        {
            title: 'Doctor',
            key: 'doctor',
            render: (_, record) => (
                <div className="flex items-center gap-3">
                    <img
                        src={record.photo || '/doctors/female-doctor.png'}
                        alt={record.fullName}
                        className="w-12 h-12 rounded-xl object-cover object-top border border-slate-200 bg-slate-100"
                        onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = '/doctors/female-doctor.png';
                        }}
                    />
                    <div>
                        <p className="font-bold text-slate-800 m-0">{record.fullName}</p>
                        {record.bio && (
                            <p className="text-xs text-slate-400 m-0 max-w-xs truncate">{record.bio}</p>
                        )}
                    </div>
                </div>
            ),
        },
        {
            title: 'Specialty',
            dataIndex: 'specialty',
            key: 'specialty',
            render: (specialty) => (
                <Tag color="green" className="font-bold uppercase text-[10px] tracking-wider rounded-full px-3 py-0.5">
                    {specialty}
                </Tag>
            ),
        },
        {
            title: 'Experience',
            dataIndex: 'yearsOfExperience',
            key: 'yearsOfExperience',
            render: (years) => <span className="font-semibold text-slate-600">{years}+ Years</span>,
        },
        {
            title: 'Public Status',
            key: 'isActive',
            render: (_, record) => (
                <div className="flex items-center gap-2">
                    <Switch
                        checked={record.isActive}
                        onChange={() => handleToggleActive(record)}
                    />
                    <span className={`text-xs font-bold ${record.isActive ? 'text-emerald-600' : 'text-slate-400'}`}>
                        {record.isActive ? 'Active' : 'Hidden'}
                    </span>
                </div>
            ),
        },
        {
            title: 'Actions',
            key: 'actions',
            render: (_, record) => (
                <div className="flex items-center gap-2">
                    <Button
                        size="small"
                        icon={<FiEdit2 />}
                        onClick={() => openEditModal(record)}
                        className="rounded-lg flex items-center gap-1"
                    >
                        Edit
                    </Button>
                    <Popconfirm
                        title="Delete doctor profile?"
                        description="This will permanently remove this doctor from the directory."
                        onConfirm={() => handleDelete(record._id)}
                        okText="Delete"
                        okButtonProps={{ danger: true }}
                        cancelText="Cancel"
                    >
                        <Button
                            size="small"
                            danger
                            icon={<FiTrash2 />}
                            className="rounded-lg flex items-center gap-1"
                        >
                            Delete
                        </Button>
                    </Popconfirm>
                </div>
            ),
        },
    ];

    return (
        <Layout>
            <div className="max-w-7xl mx-auto">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                    <div>
                        <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-widest mb-1">
                            <FiUserCheck /> Public Showcase Manager
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-black text-slate-800 m-0">
                            Doctor Profiles
                        </h1>
                        <p className="text-slate-500 text-sm mt-1">
                            Manage doctors displayed in &quot;Meet Our Top Specialists&quot; and the Doctors Directory.
                        </p>
                    </div>
                    <Button
                        type="primary"
                        size="large"
                        icon={<FiPlus />}
                        onClick={openCreateModal}
                        className="bg-primary hover:bg-emerald-600 border-none rounded-xl h-12 px-6 font-bold flex items-center gap-2 shadow-lg shadow-primary/20"
                    >
                        Add Doctor Profile
                    </Button>
                </div>

                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 sm:p-6">
                    <div className="mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <Input
                            prefix={<FiSearch className="text-slate-400 mr-1" />}
                            placeholder="Search by doctor name or specialty..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="max-w-sm h-11 rounded-xl"
                            allowClear
                        />
                        <div className="text-xs font-semibold text-slate-500">
                            Showing {filteredDoctors.length} of {doctors.length} profiles
                        </div>
                    </div>

                    <Table
                        columns={columns}
                        dataSource={filteredDoctors}
                        rowKey="_id"
                        loading={loading}
                        pagination={{ pageSize: 10 }}
                    />
                </div>
            </div>

            <Modal
                title={
                    <span className="text-lg font-bold text-slate-800">
                        {editingDoctor ? 'Edit Doctor Profile' : 'Add New Doctor Profile'}
                    </span>
                }
                open={modalOpen}
                onCancel={() => {
                    setModalOpen(false);
                    setEditingDoctor(null);
                    setPhotoDataUrl('');
                }}
                footer={null}
                centered
                width={560}
            >
                <Form layout="vertical" form={form} onFinish={handleSave} className="mt-4">
                    <Form.Item
                        label="Full Name"
                        name="fullName"
                        rules={[{ required: true, message: 'Please enter the doctor full name' }]}
                    >
                        <Input placeholder="e.g. Dr. Hari Lal Prasad" className="h-11 rounded-xl" />
                    </Form.Item>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Form.Item
                            label="Specialty"
                            name="specialty"
                            rules={[{ required: true, message: 'Please enter specialty' }]}
                        >
                            <Input placeholder="e.g. Dermatology" className="h-11 rounded-xl" />
                        </Form.Item>

                        <Form.Item
                            label="Years of Experience"
                            name="yearsOfExperience"
                            rules={[{ required: true, message: 'Please enter years of experience' }]}
                        >
                            <InputNumber min={0} max={80} placeholder="e.g. 15" className="w-full h-11 rounded-xl pt-1" />
                        </Form.Item>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                        <Form.Item
                            label="Display Order (Lower shows first)"
                            name="displayOrder"
                        >
                            <InputNumber min={0} className="w-full h-11 rounded-xl pt-1" />
                        </Form.Item>

                        <Form.Item label="Active on Public Site" name="isActive" valuePropName="checked">
                            <Switch />
                        </Form.Item>
                    </div>

                    <Form.Item label="Short Bio (Optional)" name="bio">
                        <Input.TextArea
                            rows={3}
                            placeholder="Brief background, qualifications, and clinical focus..."
                            className="rounded-xl"
                        />
                    </Form.Item>

                    <Form.Item label="Doctor Photo (JPG/PNG, max 2MB)" required>
                        <div className="flex items-center gap-4">
                            {photoDataUrl && (
                                <img
                                    src={photoDataUrl}
                                    alt="Preview"
                                    className="w-20 h-24 rounded-xl object-cover object-top border border-slate-200"
                                />
                            )}
                            <Upload
                                accept=".jpg,.jpeg,.png"
                                showUploadList={false}
                                beforeUpload={handlePhotoBeforeUpload}
                            >
                                <Button icon={<FiUpload />} className="rounded-xl h-11 flex items-center gap-2">
                                    {photoDataUrl ? 'Change Photo' : 'Upload Photo'}
                                </Button>
                            </Upload>
                        </div>
                    </Form.Item>

                    <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
                        <Button
                            onClick={() => setModalOpen(false)}
                            className="rounded-xl h-10 px-5"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="primary"
                            htmlType="submit"
                            loading={submitting}
                            className="bg-primary hover:bg-emerald-600 border-none rounded-xl h-10 px-6 font-bold"
                        >
                            {editingDoctor ? 'Save Changes' : 'Create Doctor'}
                        </Button>
                    </div>
                </Form>
            </Modal>
        </Layout>
    );
};

export default DoctorProfiles;
