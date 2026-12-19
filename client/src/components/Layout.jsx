import { useState, useCallback } from 'react';
import { Outlet } from 'react-router-dom';
import { Menu, Compass, Plus } from 'lucide-react';
import Sidebar from './Sidebar';
import ApplicationModal from './ApplicationModal';
import ProfileModal from './ProfileModal';
import { applicationService } from '../services/applicationService';
import { useToast } from '../context/ToastContext';

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [modalState, setModalState] = useState({ open: false, application: null });
  const [saving, setSaving] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const { showToast } = useToast();

  const triggerRefresh = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

  const openCreateModal = useCallback(() => {
    setModalState({ open: true, application: null });
  }, []);

  const openEditModal = useCallback((application) => {
    setModalState({ open: true, application });
  }, []);

  const closeModal = useCallback(() => {
    if (!saving) {
      setModalState({ open: false, application: null });
    }
  }, [saving]);

  const handleSaveApplication = useCallback(
    async (payload) => {
      setSaving(true);
      try {
        if (modalState.application) {
          const id = modalState.application.id || modalState.application._id;
          await applicationService.update(id, payload);
          showToast('Application updated successfully', 'success');
        } else {
          await applicationService.create(payload);
          showToast('Application added successfully', 'success');
        }
        setModalState({ open: false, application: null });
        triggerRefresh();
      } catch (err) {
        showToast(err.message || 'Could not save application', 'error');
        throw err;
      } finally {
        setSaving(false);
      }
    },
    [modalState.application, showToast, triggerRefresh]
  );

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onAddApplication={openCreateModal}
        onOpenProfile={() => setProfileOpen(true)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur lg:hidden">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-white">
                <Compass className="h-4 w-4" />
              </div>
              <span className="text-sm font-bold text-slate-900">PlaceTrack</span>
            </div>
          </div>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1.5 text-xs font-medium text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </button>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet
            context={{
              refreshKey,
              triggerRefresh,
              openCreateModal,
              openEditModal,
            }}
          />
        </main>
      </div>

      <ApplicationModal
        open={modalState.open}
        application={modalState.application}
        saving={saving}
        onClose={closeModal}
        onSubmit={handleSaveApplication}
      />

      <ProfileModal open={profileOpen} onClose={() => setProfileOpen(false)} />
    </div>
  );
};

export default Layout;
