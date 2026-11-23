import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  UserPlus,
} from "lucide-react";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import { createContentCreator } from "../../service/api/contentCreator";

const initialForm = {
  name: "",
  email: "",
  password: "",
  phone: "",
};

const AdminContentCreators = () => {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [createdCreator, setCreatedCreator] = useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage("");
    setCreatedCreator(null);
    setLoading(true);

    try {
      const response = await createContentCreator(form);
      if (!response?.success) {
        setErrorMessage(
          response?.message || "Failed to create content creator account.",
        );
        return;
      }

      const creator =
        response.creator ||
        response.contentCreator ||
        response.data?.creator ||
        response.data ||
        response;
      setCreatedCreator({
        name: creator.name || form.name,
        email: creator.email || form.email,
        id: creator.id || creator._id || response.id || response.creatorId,
      });
      setForm(initialForm);
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          "Failed to create content creator account.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (event) => {
    setErrorMessage("");
    setForm((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));
  };

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      <Sidebar role="admin" />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar title="Create Content Creator" role="admin" />
        <main className="flex-1 space-y-6 overflow-y-auto p-6 sm:p-8">
          {errorMessage && (
            <div className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs font-semibold text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {errorMessage}
            </div>
          )}

          {createdCreator && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
              <div className="flex items-start gap-2 text-sm font-bold text-emerald-800">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                Content creator account created
              </div>
              <p className="mt-2 text-xs text-emerald-800">
                {createdCreator.name} · {createdCreator.email}
              </p>
              {createdCreator.id && (
                <p className="mt-1 break-all text-xs text-emerald-700">
                  Creator ID: <strong>{createdCreator.id}</strong>
                </p>
              )}
            </div>
          )}

          <section className="mx-auto max-w-3xl rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6 flex items-start gap-3">
              <div className="rounded-2xl bg-sky-50 p-3 text-sky-700">
                <UserPlus className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  New creator account
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Create login credentials for a content creator.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-1.5">
                  <span className="block text-xs font-semibold text-slate-600">
                    Full name
                  </span>
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                    autoComplete="name"
                    placeholder="Creator Name"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm text-slate-800 outline-none transition focus:border-sky-500"
                  />
                </label>

                <label className="space-y-1.5">
                  <span className="block text-xs font-semibold text-slate-600">
                    Phone
                  </span>
                  <input
                    name="phone"
                    type="tel"
                    value={form.phone}
                    onChange={handleChange}
                    required
                    autoComplete="tel"
                    placeholder="9876543210"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm text-slate-800 outline-none transition focus:border-sky-500"
                  />
                </label>

                <label className="space-y-1.5">
                  <span className="block text-xs font-semibold text-slate-600">
                    Email
                  </span>
                  <input
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    required
                    autoComplete="email"
                    placeholder="creator@example.com"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm text-slate-800 outline-none transition focus:border-sky-500"
                  />
                </label>

                <label className="space-y-1.5">
                  <span className="block text-xs font-semibold text-slate-600">
                    Temporary password
                  </span>
                  <input
                    name="password"
                    type="password"
                    value={form.password}
                    onChange={handleChange}
                    required
                    autoComplete="new-password"
                    placeholder="Set a temporary password"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm text-slate-800 outline-none transition focus:border-sky-500"
                  />
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <UserPlus className="h-4 w-4" />
                )}
                Create account
              </button>
            </form>
          </section>
        </main>
      </div>
    </div>
  );
};

export default AdminContentCreators;
