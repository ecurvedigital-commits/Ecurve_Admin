import { useState, useEffect } from "react";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import {
  UserPlus,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Upload,
  Eye,
  EyeOff,
  Filter,
} from "lucide-react";
import { createEmployee } from "../../service/api/emp";
import { createHr } from "../../service/api/hr";
import { createTrainer } from "../../service/api/trainer";
import { getAdminUsers } from "../../service/api/users";

const CreateProfile = () => {
  const [usersList, setUsersList] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [fetchLoading, setFetchLoading] = useState(false);
  const [activeFilterRole, setActiveFilterRole] = useState("");

  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    role: "employee",
    designation: "Frontend Developer",
    department: "Engineering",
    profilePhoto: null,
  });

  const [photoPreview, setPhotoPreview] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successToast, setSuccessToast] = useState("");

  const fetchUsers = async (role = "") => {
    setFetchLoading(true);
    try {
      const data = await getAdminUsers(role);
      if (data?.success && Array.isArray(data?.users)) {
        setUsersList(data.users);
        setTotalCount(data.total || data.users.length);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setFetchLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers(activeFilterRole);
  }, [activeFilterRole]);

  const handleRoleChange = (role) => {
    let dept = "Engineering";
    let desig = "Frontend Developer";

    if (role === "hr") {
      dept = "Human Resources";
      desig = "HR Manager";
    } else if (role === "trainer") {
      dept = "Learning & Development";
      desig = "Senior Technical Trainer";
    }

    setNewUser({
      ...newUser,
      role: role,
      department: dept,
      designation: desig,
    });
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setNewUser({ ...newUser, profilePhoto: file });
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    try {
      const payload = {
        name: newUser.name,
        email: newUser.email,
        password: newUser.password,
        phone: newUser.phone,
        designation: newUser.designation,
        department: newUser.department,
        profilePhoto: newUser.profilePhoto,
      };

      let data;
      if (newUser.role === "hr") {
        data = await createHr(payload);
      } else if (newUser.role === "trainer") {
        data = await createTrainer(payload);
      } else {
        data = await createEmployee(payload);
      }

      if (data?.success) {
        setSuccessToast(
          data?.message ||
            `${newUser.role.toUpperCase()} created successfully!`,
        );

        fetchUsers(activeFilterRole);

        setNewUser({
          name: "",
          email: "",
          password: "",
          phone: "",
          role: newUser.role,
          designation: newUser.designation,
          department: newUser.department,
          profilePhoto: null,
        });
        setPhotoPreview(null);

        setTimeout(() => {
          setSuccessToast("");
        }, 3500);
      } else {
        setErrorMsg(data?.message || "Failed to create profile.");
      }
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message || "Error occurred while creating profile.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex relative">
      {successToast && (
        <div className="fixed top-6 right-6 z-50 flex items-center gap-3 bg-white border border-emerald-200 text-emerald-700 px-5 py-3.5 rounded-2xl shadow-xl shadow-emerald-500/10 animate-in fade-in">
          <div className="h-8 w-8 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-800">Success</p>
            <p className="text-xs text-slate-500">{successToast}</p>
          </div>
        </div>
      )}

      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar title="Staff Profiles Directory" />
        <main className="flex-1 p-6 sm:p-8 space-y-6 overflow-y-auto">
          {errorMsg && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  New Staff Registration
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Fill credentials and upload optional profile photo
                </p>
              </div>

              <form onSubmit={handleCreateUser} className="space-y-4 text-xs">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1.5 uppercase">
                    Select Profile Role
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {["employee", "hr", "trainer"].map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => handleRoleChange(r)}
                        className={`py-2 rounded-xl text-xs font-bold uppercase transition-all cursor-pointer border ${
                          newUser.role === r
                            ? "bg-sky-500 text-white border-sky-500 shadow-md shadow-sky-500/20"
                            : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rahul Sharma"
                    value={newUser.name}
                    onChange={(e) =>
                      setNewUser({ ...newUser, name: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-sky-500"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Official Email Address
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="rahul.emp@gmail.com"
                    value={newUser.email}
                    onChange={(e) =>
                      setNewUser({ ...newUser, email: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-sky-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Password
                    </label>
                    <div className="relative flex items-center">
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        placeholder="••••••••"
                        value={newUser.password}
                        onChange={(e) =>
                          setNewUser({ ...newUser, password: e.target.value })
                        }
                        className="w-full pl-3 pr-8 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-sky-500"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-2.5 text-slate-400 hover:text-slate-600"
                      >
                        {showPassword ? (
                          <EyeOff className="h-3.5 w-3.5" />
                        ) : (
                          <Eye className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Phone Number
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="9876543210"
                      value={newUser.phone}
                      onChange={(e) =>
                        setNewUser({ ...newUser, phone: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-sky-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Designation
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Frontend Developer"
                      value={newUser.designation}
                      onChange={(e) =>
                        setNewUser({ ...newUser, designation: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-sky-500"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Department
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Engineering"
                      value={newUser.department}
                      onChange={(e) =>
                        setNewUser({ ...newUser, department: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-sky-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Profile Photo (Optional)
                  </label>
                  <div className="flex items-center gap-3">
                    <label className="flex-1 border-2 border-dashed border-slate-200 hover:border-sky-500 rounded-xl p-3 flex items-center justify-center gap-2 cursor-pointer bg-slate-50 transition-colors">
                      <Upload className="h-4 w-4 text-slate-400" />
                      <span className="text-slate-500 text-xs truncate">
                        {newUser.profilePhoto
                          ? newUser.profilePhoto.name
                          : "Select photo from computer"}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoChange}
                        className="hidden"
                      />
                    </label>
                    {photoPreview && (
                      <img
                        src={photoPreview}
                        alt="Preview"
                        className="h-10 w-10 rounded-xl object-cover border border-slate-200 shrink-0"
                      />
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-sky-500 hover:bg-sky-600 text-white font-bold rounded-xl transition-all shadow-md shadow-sky-500/25 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <UserPlus className="h-4 w-4" />
                      <span>Create {newUser.role.toUpperCase()} Profile</span>
                    </>
                  )}
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    Registered Staff ({totalCount})
                  </h3>
                  <p className="text-xs text-slate-400">
                    Live profiles retrieved from database
                  </p>
                </div>

                <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl text-xs font-semibold">
                  {[
                    { label: "All", value: "" },
                    { label: "Employees", value: "employee" },
                    { label: "HR", value: "hr" },
                    { label: "Trainers", value: "trainer" },
                  ].map((filter) => (
                    <button
                      key={filter.value}
                      onClick={() => setActiveFilterRole(filter.value)}
                      className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                        activeFilterRole === filter.value
                          ? "bg-white text-slate-900 shadow-sm font-bold"
                          : "text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      {filter.label}
                    </button>
                  ))}
                </div>
              </div>

              {fetchLoading ? (
                <div className="py-16 flex flex-col items-center justify-center text-slate-400 gap-2">
                  <Loader2 className="h-6 w-6 animate-spin text-sky-500" />
                  <span className="text-xs">Fetching registered users...</span>
                </div>
              ) : usersList.length === 0 ? (
                <div className="py-16 text-center text-xs text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                  No staff members found for selected role.
                </div>
              ) : (
                <div className="divide-y divide-slate-100 text-xs">
                  {usersList.map((st) => (
                    <div
                      key={st._id}
                      className="py-3.5 flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3">
                        {st.profilePhoto ? (
                          <img
                            src={st.profilePhoto}
                            alt={st.name}
                            className="h-10 w-10 rounded-full object-cover border border-slate-200 shrink-0"
                          />
                        ) : (
                          <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-sky-400 to-blue-600 text-white font-bold flex items-center justify-center shrink-0 text-xs uppercase">
                            {st.name.slice(0, 2)}
                          </div>
                        )}
                        <div className="space-y-0.5">
                          <p className="font-bold text-slate-800 text-sm">
                            {st.name}
                          </p>
                          <p className="text-slate-400 text-[11px]">
                            {st.email} &bull; +91 {st.phone}
                          </p>
                          <p className="text-slate-600 font-medium text-[11px]">
                            {st.designation} &bull; {st.department}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`shrink-0 px-3 py-1 rounded-full font-bold uppercase text-[10px] ${
                          st.role === "hr"
                            ? "bg-purple-50 text-purple-600 border border-purple-100"
                            : st.role === "trainer"
                              ? "bg-emerald-50 text-emerald-600 border border-emerald-100"
                              : "bg-sky-50 text-sky-600 border border-sky-100"
                        }`}
                      >
                        {st.role}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default CreateProfile;
