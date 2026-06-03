import React, { useState, useRef, useEffect } from "react";
import { UserIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { setSelectedNbfc } from "@/redux/features/nbfc/nbfcSlice";
import { clearCredentials } from "@/redux/features/auth/authSlice";
import { ProfileModal } from "./ProfileModal";
import { DUMMY_NBFC_PARTNERS } from "@/lib/dummyNbfcData";
import type { RootState } from "@/redux/store";
import {
  endStaticSession,
  getStaticSelectedNbfcId,
  setStaticSelectedNbfcId,
} from "@/lib/staticSession";

import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

type HeaderAuthUser = {
  first_name?: string;
  last_name?: string;
  user_type?: string;
  pf_no?: string;
  pf_number?: string;
  employee_pf?: string;
  mobile_no?: string;
  phone?: string;
  last_login?: string;
  profile_image?: string;
  role?: Array<{ role_name?: string }>;
};

const nbfcArray = DUMMY_NBFC_PARTNERS;

const toSelectedNbfcPayload = (nbfc: (typeof DUMMY_NBFC_PARTNERS)[number]) => ({
  ...nbfc,
  business_limit: Number(String(nbfc.business_limit).replace(/[^0-9]/g, "")) || 0,
});

const Header: React.FC = () => {
  const [, setOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [profileModalPosition, setProfileModalPosition] = useState({ top: 0, right: 0 });
  const menuRef = useRef<HTMLDivElement>(null);
  const profileButtonRef = useRef<HTMLButtonElement>(null);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  /** Get user data from Redux */
  const user = useSelector((state: RootState) => state.auth.user) as HeaderAuthUser | null;

  /** Selected NBFC from Redux */


  /** 🔥 Local state from localStorage (ID only) */
  const [selectedNbfc, setSelectedNbfcLocal] = useState(getStaticSelectedNbfcId() || "");

  /** 🔥 Auto-select from localStorage OR first NBFC */
  useEffect(() => {
    if (nbfcArray.length === 0) return;

    const storedId = getStaticSelectedNbfcId();

    if (storedId) {
      const found = nbfcArray.find((nb) => String(nb.partner_id ?? nb.id) === storedId);

      if (found) {
        dispatch(setSelectedNbfc(toSelectedNbfcPayload(found)));
        setSelectedNbfcLocal(storedId);
        return;
      }
    }

    // Fallback → select first NBFC
    const first = nbfcArray[0];
    const firstId = String(first.partner_id ?? first.id);

    dispatch(setSelectedNbfc(toSelectedNbfcPayload(first)));
    setSelectedNbfcLocal(firstId);
    setStaticSelectedNbfcId(firstId);

  }, [dispatch]);

  /** Close dropdown when clicking outside */
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    dispatch(clearCredentials());
    endStaticSession({ markLoggedOut: true });
    navigate('/');
  };

  const handleProfileClick = () => {
    if (profileButtonRef.current) {
      const rect = profileButtonRef.current.getBoundingClientRect();
      setProfileModalPosition({
        top: rect.bottom + 8,
        right: window.innerWidth - rect.right,
      });
      setProfileModalOpen(true);
      setOpen(false);
    }
  };

  const handleResetPassword = () => {
    navigate("/reset-password");
  };

  // Format user data for the modal
  const userData = {
    name: user ? `${user.first_name || ''} ${user.last_name || ''}`.trim() || 'User' : 'User',
    role: user?.role?.[0]?.role_name || user?.user_type || 'User',
    pfNo: user?.pf_no || user?.pf_number || user?.employee_pf || 'N/A',
    mobileNo: user?.mobile_no || user?.phone || 'N/A',
    lastLogin: user?.last_login || new Date().toLocaleString(),
    profileImage: user?.profile_image || undefined,
  };

  return (
    <header className="sticky top-0 z-50 bg-white shadow-[0_2px_0_rgba(0,0,0,0.05)]">
      <div className="w-full">
        <nav className="flex items-center justify-between py-3">

          {/* NBFC Dropdown */}
          <div className="px-3 mb-2">
            <Select
              value={selectedNbfc}
              onValueChange={(value) => {
                setSelectedNbfcLocal(value);

                const nbfc = nbfcArray.find((nb) => String(nb.partner_id ?? nb.id) === value);

                if (nbfc) {
                  dispatch(setSelectedNbfc(toSelectedNbfcPayload(nbfc)));
                  setStaticSelectedNbfcId(value);
                }
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select NBFC" />
              </SelectTrigger>

              <SelectContent>
                {nbfcArray.map((nbfc) => (
                  <SelectItem
                    key={nbfc.partner_id ?? nbfc.id}
                    value={String(nbfc.partner_id ?? nbfc.id)}
                  >
                    {nbfc.nbfc_name ?? nbfc.name ?? "-"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* RIGHT MENU */}
          <div className="relative mr-6" ref={menuRef}>
            <button
              ref={profileButtonRef}
              onClick={handleProfileClick}
              className="flex items-center space-x-2"
            >
              <UserIcon className="w-6 h-6 text-gray-600 cursor-pointer" />
            </button>
          </div>
        </nav>
      </div>

      {/* Profile Modal */}
      <ProfileModal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        position={profileModalPosition}
        userData={userData}
        onResetPassword={handleResetPassword}
        onLogout={handleLogout}
      />
    </header>
  );
};

export default Header;
