import { useEffect, useMemo, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import {
  Select as UiSelect,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { Card, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';
import { Separator } from '../ui/separator';
import { toast } from 'sonner';
import type { User } from '../../lib/user-mocks';
import { getUserRoleId } from '../../lib/user-mocks';
import Select from 'react-select';
import makeAnimated from 'react-select/animated';

interface UserRegistrationDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (userData: Omit<Partial<User>, 'role'> & { role?: string }) => void;
  existingUser?: User | null;
  roles?: Array<{ id: string; name: string }>;
  nbfcs?: Array<{ partner_id?: string | number; id?: string | number; nbfc_name?: string; name?: string }>;
}

type FormState = {
  first_name: string;
  last_name: string;
  email: string;
  mobile: string;
  dob: string;
  gender: string;
  role: string;
  department: string;
  designation: string;
  pf_no: string;
  user_type: User['user_type'] | '';
  partner_id: string[];
  branch: string;
};

const buildInitData = (user?: User | null): FormState => ({
  first_name: user?.first_name ?? '',
  last_name: user?.last_name ?? '',
  email: user?.email ?? '',
  mobile: user?.mobile ?? user?.mobile_no ?? '',
  dob: user?.dob ?? '',
  gender: user?.gender ?? '',
  role: user ? getUserRoleId(user) : '',
  department: user?.department ?? '',
  designation: user?.designation ?? '',
  pf_no: user?.pf_no ?? '',
  user_type: user?.user_type ?? '',
  partner_id: user?.partner_id ?? [],
  branch: user?.branch ?? '',
});

export default function UserRegistrationDialog({
  open,
  onClose,
  onSubmit,
  existingUser = null,
  roles = [],
  nbfcs = [],
}: UserRegistrationDialogProps) {
  const animatedComponents = makeAnimated();
  const [formData, setFormData] = useState<FormState>(() => buildInitData(existingUser));
  const [step, setStep] = useState(1);

  const partnerOptions = useMemo(
    () =>
      nbfcs.map((nbfc) => {
        const id = String(nbfc.partner_id ?? nbfc.id);
        return { value: id, label: nbfc.nbfc_name ?? nbfc.name ?? id };
      }),
    [nbfcs]
  );

  const selectedPartnerOptions = useMemo(() => {
    return partnerOptions.filter((option) => formData.partner_id.includes(option.value));
  }, [formData.partner_id, partnerOptions]);

  useEffect(() => {
    if (!open) return;
    setFormData(buildInitData(existingUser));
    setStep(1);
  }, [existingUser, open]);

  const handleInputChange = (field: keyof FormState, value: FormState[keyof FormState]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const validate = () => {
    if (
      !formData.first_name ||
      !formData.last_name ||
      !formData.email ||
      !formData.mobile ||
      !formData.pf_no ||
      !formData.user_type ||
      !formData.role ||
      !formData.department
    ) {
      toast.error('Please fill all required fields');
      return false;
    }

    if (formData.user_type === 'branch' && (!formData.branch || formData.partner_id.length === 0)) {
      toast.error('Branch users need a branch and at least one mapped partner');
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast.error('Please enter a valid email address');
      return false;
    }

    const phoneRegex = /^[6-9]\d{9}$/;
    if (!phoneRegex.test(String(formData.mobile).replace(/\s/g, ''))) {
      toast.error('Please enter a valid 10-digit Indian mobile number');
      return false;
    }

    return true;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    const userType = (formData.user_type || 'branch') as User['user_type'];

    onSubmit({
      ...formData,
      user_type: userType,
      mobile_no: formData.mobile,
      role: formData.role,
      is_active: existingUser?.is_active ?? true,
      created_at: existingUser?.created_at ?? new Date().toISOString(),
    });
    onClose();
  };

  const totalSteps = 2;

  return (
    <Dialog open={open} onOpenChange={(openState) => !openState && onClose()}>
      <DialogContent className="w-[60vw] max-w-6xl sm:max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{existingUser ? 'Edit User' : 'Register New User'}</DialogTitle>
          <DialogDescription>
            {existingUser ? 'Update user information and role mapping' : 'Fill in the details to create a new user account'}
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center justify-between mb-6">
          {[1, 2].map((item) => (
            <div key={item} className="flex items-center flex-1">
              <div className={`h-2 flex-1 rounded-full transition-colors ${item <= step ? 'bg-blue-600' : 'bg-gray-200'}`} />
              {item < totalSteps && <div className="w-2" />}
            </div>
          ))}
        </div>

        <div className="space-y-6">
          {step === 1 && (
            <Card>
              <CardContent className="p-2 space-y-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-medium">Personal Information</h3>
                  <Badge variant="outline">Step 1 of {totalSteps}</Badge>
                </div>
                <Separator />
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="first_name">First Name *</Label>
                    <Input
                      className="mt-2"
                      id="first_name"
                      value={formData.first_name}
                      onChange={(event) => handleInputChange('first_name', event.target.value)}
                      placeholder="Enter first name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="last_name">Last Name *</Label>
                    <Input
                      className="mt-2"
                      id="last_name"
                      value={formData.last_name}
                      onChange={(event) => handleInputChange('last_name', event.target.value)}
                      placeholder="Enter last name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">Email Address *</Label>
                    <Input
                      className="mt-2"
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(event) => handleInputChange('email', event.target.value)}
                      placeholder="user@example.com"
                    />
                  </div>
                  <div>
                    <Label htmlFor="mobile">Phone Number *</Label>
                    <Input
                      className="mt-2"
                      id="mobile"
                      value={formData.mobile}
                      onChange={(event) => handleInputChange('mobile', event.target.value)}
                      placeholder="Mobile Number"
                    />
                  </div>
                  <div>
                    <Label htmlFor="dob">Date of Birth</Label>
                    <Input
                      className="mt-2"
                      id="dob"
                      type="date"
                      value={formData.dob}
                      onChange={(event) => handleInputChange('dob', event.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="gender">Gender</Label>
                    <UiSelect value={formData.gender} onValueChange={(value) => handleInputChange('gender', value)}>
                      <SelectTrigger className="w-full mt-2">
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Male">Male</SelectItem>
                        <SelectItem value="Female">Female</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </UiSelect>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {step === 2 && (
            <Card>
              <CardContent className="p-2 space-y-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-medium">Official Information</h3>
                  <Badge variant="outline">Step 2 of {totalSteps}</Badge>
                </div>
                <Separator />
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="pf_no">Employee ID *</Label>
                    <Input
                      className="mt-2"
                      id="pf_no"
                      value={formData.pf_no}
                      onChange={(event) => handleInputChange('pf_no', event.target.value)}
                      placeholder="EMP-Code"
                      disabled={!!existingUser}
                    />
                  </div>
                  <div>
                    <Label htmlFor="designation">Designation</Label>
                    <Input
                      className="mt-2"
                      id="designation"
                      value={formData.designation}
                      onChange={(event) => handleInputChange('designation', event.target.value)}
                      placeholder="Enter designation"
                    />
                  </div>
                  <div>
                    <Label htmlFor="department">Department *</Label>
                    <UiSelect value={formData.department} onValueChange={(value) => handleInputChange('department', value)}>
                      <SelectTrigger className="w-full mt-2">
                        <SelectValue placeholder="Select department" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Digital Lending">Digital Lending</SelectItem>
                        <SelectItem value="Credit Operations">Credit Operations</SelectItem>
                        <SelectItem value="Risk & Compliance">Risk & Compliance</SelectItem>
                        <SelectItem value="Branch Operations">Branch Operations</SelectItem>
                        <SelectItem value="Gold Loan Desk">Gold Loan Desk</SelectItem>
                        <SelectItem value="Retail Assets">Retail Assets</SelectItem>
                        <SelectItem value="Finance">Finance</SelectItem>
                      </SelectContent>
                    </UiSelect>
                  </div>
                  <div>
                    <Label htmlFor="role">Role *</Label>
                    <UiSelect value={formData.role} onValueChange={(value) => handleInputChange('role', value)}>
                      <SelectTrigger className="w-full mt-2">
                        <SelectValue placeholder="Select role" />
                      </SelectTrigger>
                      <SelectContent>
                        {roles.map((role) => (
                          <SelectItem key={role.id} value={role.id}>
                            {role.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </UiSelect>
                  </div>
                  <div>
                    <Label htmlFor="user_type">User Type *</Label>
                    <UiSelect value={formData.user_type} onValueChange={(value) => handleInputChange('user_type', value as User['user_type'])}>
                      <SelectTrigger className="w-full mt-2">
                        <SelectValue placeholder="Select user type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admin">Admin Console</SelectItem>
                        <SelectItem value="branch">Branch User</SelectItem>
                        <SelectItem value="bank">Bank User</SelectItem>
                        <SelectItem value="nbfc">Partner User</SelectItem>
                      </SelectContent>
                    </UiSelect>
                  </div>
                  <div>
                    <Label htmlFor="branch">Branch</Label>
                    <Input
                      className="mt-2"
                      id="branch"
                      value={formData.branch}
                      onChange={(event) => handleInputChange('branch', event.target.value)}
                      placeholder="e.g., Pune Camp"
                    />
                  </div>
                  <div className="col-span-2">
                    <Label htmlFor="partner_id">Mapped Branches / Partners</Label>
                    <Select
                      className="mt-2"
                      closeMenuOnSelect={false}
                      components={animatedComponents}
                      value={selectedPartnerOptions}
                      isMulti
                      onChange={(options) => {
                        const values = options?.map((option) => String(option.value)) || [];
                        handleInputChange('partner_id', values);
                      }}
                      options={partnerOptions}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <DialogFooter className="flex items-center justify-between">
          <div className="flex gap-2">
            {step > 1 && (
              <Button variant="outline" onClick={() => setStep(step - 1)}>
                Previous
              </Button>
            )}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            {step < totalSteps ? (
              <Button onClick={() => setStep(step + 1)}>Next</Button>
            ) : (
              <Button onClick={handleSubmit}>{existingUser ? 'Update User' : 'Register User'}</Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
