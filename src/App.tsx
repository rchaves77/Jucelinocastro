import React, { useState, useEffect, useRef } from 'react';
import { fetchCloudJsonCollection, upsertCloudJsonRecord } from './lib/supabase';
import {
  UserRole,
  User,
  ChatMessage,
  Appointment,
  Patient,
  AttendanceCertificate,
} from './types';
import { mockChatMessages } from './db/mockDb';
import { Header } from './components/layout/Header';
import { Sidebar, ActiveTab } from './components/layout/Sidebar';
import { ImageZoomModal } from './components/common/ImageZoomModal';
import { ChatDrawer } from './components/chat/ChatDrawer';
import { ToastProvider } from './components/common/Toast';
import { AgendaProvider, useAgenda } from './features/agenda/context/AgendaContext';
import { PatientProvider, usePatients } from './features/pacientes/context/PatientContext';
import { UserProvider, useUsers } from './features/equipe/context/UserContext';
import { useEvolutionTemplates } from './features/templates/hooks/useEvolutionTemplates';
import { useAuditState } from './features/audit/hooks/useAuditState';
import { useCertificateState } from './features/certificates/hooks/useCertificateState';
import { useNotificationState } from './features/notifications/hooks/useNotificationState';
import { useTasksState } from './features/tarefas/hooks/useTasksState';

// Features
import { AdminDashboard } from './features/dashboards/AdminDashboard';
import { PhysioDashboard } from './features/dashboards/PhysioDashboard';
import { SecretaryDashboard } from './features/dashboards/SecretaryDashboard';
import { AdvancedAgendaDashboard } from './features/agenda/AdvancedAgendaDashboard';
import { PatientManagementDashboard } from './features/pacientes/PatientManagementDashboard';
import { PatientPortal } from './features/pacientes/PatientPortal';
import { OnlineBooking } from './features/agendamento-online/OnlineBooking';
import { AnalyticsDashboard } from './features/analytics/AnalyticsDashboard';
import { TeamManagementDashboard } from './features/equipe/TeamManagementDashboard';
import { TasksManagementDashboard } from './features/tarefas/TasksManagementDashboard';
import { LoginOverlay } from './features/auth/LoginOverlay';
import { GoogleReviewModal } from './components/common/GoogleReviewModal';
import { WhatsAppDispatchModal } from './components/common/WhatsAppDispatchModal';
import { PendingApprovalsModal } from './features/equipe/components/PendingApprovalsModal';
import { AuditLogModal } from './features/audit/components/AuditLogModal';
import { CertificateModal } from './features/certificates/components/CertificateModal';
import { ValidationPageModal } from './features/certificates/components/ValidationPageModal';
import { UserProfileModal } from './features/equipe/components/UserProfileModal';
import { SupabaseConfigModal } from './components/common/SupabaseConfigModal';
import { PublicLandingPage } from './features/public/PublicLandingPage';
import { SpecialtyPage, SPECIALTY_SLUGS } from './features/public/SpecialtyPage';
import { QuickPatientConfirmationModal } from './features/agenda/components/QuickPatientConfirmationModal';
import { useTheme } from './hooks/useTheme';
import {
  parseInternalRoute,
  buildInternalPath,
  readSavedSessionUserId,
  saveSessionUserId,
  clearSavedSession,
} from './config/routes';
import { LayoutDashboard, Calendar, Plus, Users, MessageSquare } from 'lucide-react';

const getSpecialtySlugFromPath = (path: string) => {
  const clean = path.replace(/^\/+/, '').replace(/\.html$/i, '');
  return SPECIALTY_SLUGS.includes(clean) ? clean : null;
};

const AppContent: React.FC = () => {
  const { theme, toggleTheme } = useTheme();

  // --- ESTADOS GLOBAIS ---
  const {
    users = [],
    activeUsers = [],
    pendingUsers = [],
    refreshUsers,
    registerUser,
    approveUser,
    rejectUser,
    getPhysios,
    updateUser,
    changeUserPassword,
  } = useUsers();

  const { templates = [], addTemplate, updateTemplate, deleteTemplate } = useEvolutionTemplates();
  const { logs = [], addAuditLog, clearAuditLogs } = useAuditState();
  const { certificates = [], generateCertificate, getCertificateById } = useCertificateState();

  const {
    notifications = [],
    addNotification,
    toggleRead,
    markAllAsRead,
    deleteNotification,
    clearNotifications,
  } = useNotificationState();

  const { tasks = [], addTask, updateTask, deleteTask, toggleTaskStatus } = useTasksState({
    onTaskCreatedNotification: (title, message, targetUserId) => {
      addNotification({ title, message, type: 'task', targetUserId, linkTab: 'tarefas' });
    },
  });

  // PatientProvider — lista completa, sem filtro de busca global
  const { allPatients = [], handleConfirmPatientAttendance } = usePatients();

  // AgendaProvider — fonte única de verdade da agenda
  const { appointments, allAppointments, handleCreateOrUpdate } = useAgenda();

  // --- ROTA INICIAL & SESSÃO PERSISTIDA ---
  const initialInternalRoute =
    typeof window !== 'undefined' ? parseInternalRoute(window.location.pathname) : null;
  const initialSavedUserId = readSavedSessionUserId();

  // --- ESTADOS DE INTERFACE ---
  const initialUser =
    (initialSavedUserId ? users.find((u) => u.id === initialSavedUserId) : null) ||
    users.find((u) => u?.name?.includes('Rômulo')) ||
    activeUsers[0] ||
    users[0] ||
    null;

  const [currentUserId, setCurrentUserId] = useState<string | null>(
    initialSavedUserId || initialUser?.id || null
  );
  const currentUser =
    users.find((u) => u.id === currentUserId) ||
    users.find((u) => u?.name?.includes('Rômulo')) ||
    activeUsers[0] ||
    users[0] ||
    null;
  const [activeTab, setActiveTab] = useState<ActiveTab>(
    initialInternalRoute?.tab || 'dashboard'
  );
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const chatCloudAvailableRef = useRef(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem('jc_chat_messages');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // fallback
    }
    return mockChatMessages;
  });
  const [isChatOpen, setIsChatOpen] = useState(
    Boolean(initialInternalRoute?.tab === 'chat' && initialSavedUserId)
  );

  useEffect(() => {
    let active = true;
    fetchCloudJsonCollection<ChatMessage>('chat_mensagens').then(({ available, items }) => {
      if (!active) return;
      chatCloudAvailableRef.current = available;
      if (available && Array.isArray(items) && items.length > 0) {
        setChatMessages([...items].reverse());
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('jc_chat_messages', JSON.stringify(chatMessages));
    } catch {
      // Cache local apenas
    }
  }, [chatMessages]);
  const [isGoogleReviewOpen, setIsGoogleReviewOpen] = useState(false);
  const [isWhatsAppOpen, setIsWhatsAppOpen] = useState(false);
  const [isPendingModalOpen, setIsPendingModalOpen] = useState(false);
  const [isAuditModalOpen, setIsAuditModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isSupabaseModalOpen, setIsSupabaseModalOpen] = useState(false);
  const [isPatientConfirmationOpen, setIsPatientConfirmationOpen] = useState(false);
  const [selectedWhatsAppPatient, setSelectedWhatsAppPatient] = useState<Patient | null>(null);
  const [activeCertificate, setActiveCertificate] = useState<AttendanceCertificate | null>(null);
  const [isCertificateModalOpen, setIsCertificateModalOpen] = useState(false);
  const [isValidationModalOpen, setIsValidationModalOpen] = useState(false);
  const [validationInitialCode, setValidationInitialCode] = useState('');
  const [isLocked, setIsLocked] = useState<boolean>(
    !(Boolean(initialInternalRoute) && Boolean(initialSavedUserId))
  );
  const [isLoginModalOpen, setIsLoginModalOpen] = useState<boolean>(
    Boolean(initialInternalRoute) && !Boolean(initialSavedUserId)
  );
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(
    initialInternalRoute?.patientId || null
  );
  const [openAppointmentModal, setOpenAppointmentModal] = useState(false);
  const [openPatientModal, setOpenPatientModal] = useState(false);

  // --- ROTAS PÚBLICAS & INTERNAS ---
  const [activeSpecialtySlug, setActiveSpecialtySlug] = useState<string | null>(() =>
    getSpecialtySlugFromPath(window.location.pathname)
  );

  const navigateToTab = (
    tab: ActiveTab,
    options?: { patientId?: string | null; replace?: boolean }
  ) => {
    const nextPatientId = tab === 'pacientes' ? (options?.patientId ?? null) : null;
    setActiveTab(tab);
    setSelectedPatientId(nextPatientId);

    if (tab === 'chat') {
      setIsChatOpen(true);
    }

    const nextPath = buildInternalPath(tab, nextPatientId);
    if (typeof window !== 'undefined' && window.location.pathname !== nextPath) {
      if (options?.replace) {
        window.history.replaceState({}, '', nextPath);
      } else {
        window.history.pushState({}, '', nextPath);
      }
    }
  };

  // Normaliza /sistema -> /sistema/painel sem perder histórico
  useEffect(() => {
    if (!isLocked && typeof window !== 'undefined') {
      const expectedPath = buildInternalPath(activeTab, selectedPatientId);
      if (window.location.pathname === '/sistema' || window.location.pathname === '/sistema/') {
        window.history.replaceState({}, '', expectedPath);
      }
    }
  }, [isLocked, activeTab, selectedPatientId]);

  useEffect(() => {
    const onPopState = () => {
      const pathname = window.location.pathname;
      const parsedInternal = parseInternalRoute(pathname);

      if (parsedInternal) {
        const hasSession = Boolean(readSavedSessionUserId());
        setActiveTab(parsedInternal.tab);
        setSelectedPatientId(parsedInternal.patientId);
        setActiveSpecialtySlug(null);
        if (hasSession) {
          setIsLocked(false);
          setIsLoginModalOpen(false);
        } else {
          setIsLocked(true);
          setIsLoginModalOpen(true);
        }
        return;
      }

      setActiveSpecialtySlug(getSpecialtySlugFromPath(pathname));
      setIsLocked(true);
      setIsLoginModalOpen(false);
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateToHome = () => {
    window.history.pushState({}, '', '/');
    setActiveSpecialtySlug(null);
  };

  const navigateToSpecialty = (slug: string) => {
    window.history.pushState({}, '', `/${slug}.html`);
    setActiveSpecialtySlug(slug);
  };

  // --- LÓGICA DE NEGÓCIO ---
  const todayStr = new Date().toISOString().split('T')[0];

  // Usa a lista completa — a filtrada esconde cancelados e faltas
  const pendingConfirmationsCount = (allAppointments || []).filter(
    (a) => a.date === todayStr && a.status !== 'confirmed' && a.status !== 'completed'
  ).length;

  const handleSwitchUser = (user: User) => {
    saveSessionUserId(user.id);
    setCurrentUserId(user.id);
    setIsLocked(false);
    setIsLoginModalOpen(false);

    const parsedCurrent =
      typeof window !== 'undefined' ? parseInternalRoute(window.location.pathname) : null;
    if (parsedCurrent) {
      navigateToTab(parsedCurrent.tab, {
        patientId: parsedCurrent.patientId,
        replace: true,
      });
    } else {
      navigateToTab('dashboard');
    }
  };

  const handleLogout = () => {
    clearSavedSession();
    setIsLocked(true);
    setIsChatOpen(false);
    setActiveTab('dashboard');
    setSelectedPatientId(null);
    if (typeof window !== 'undefined' && window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
    }
    setActiveSpecialtySlug(null);
  };

  const handleConfirmAttendance = (app: Appointment) => {
    handleCreateOrUpdate({ ...app, status: 'confirmed' });
    handleConfirmPatientAttendance(app.patientId, {
      timeSlot: app.timeSlot,
      type: app.type,
      physioName: app.physioName,
    });
    addNotification({
      title: 'Presença Confirmada',
      message: `Paciente ${app.patientName} confirmado.`,
      type: 'confirmation',
      linkTab: 'agenda',
    });
  };

  const navigateToPatientRecord = (patientId: string) => {
    navigateToTab('pacientes', { patientId });
  };

  const openValidationModal = () => {
    setValidationInitialCode('');
    setIsValidationModalOpen(true);
  };

  const handleQuickNewAppointment = () => {
    navigateToTab('agenda');
    setOpenAppointmentModal(true);
  };

  const handleQuickNewPatient = () => {
    navigateToTab('pacientes');
    setOpenPatientModal(true);
  };

  const handleSendChatMessage = (content: string) => {
    if (!currentUser) return;
    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderRole: currentUser.role,
      content,
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    };
    setChatMessages((prev) => [...prev, newMsg]);
    upsertCloudJsonRecord('chat_mensagens', newMsg, chatCloudAvailableRef.current);
  };

  // --- RENDERIZAÇÃO ---

  // 1. ESTADO BLOQUEADO (LANDING PAGE OU PÁGINA DE ESPECIALIDADE)
  if (isLocked || !currentUser) {
    return (
      <div className="relative min-h-screen bg-white font-sans antialiased">
        {activeSpecialtySlug ? (
          <SpecialtyPage
            slug={activeSpecialtySlug}
            onOpenLogin={() => setIsLoginModalOpen(true)}
            onOpenValidationModal={openValidationModal}
            onNavigateHome={navigateToHome}
            onNavigateSpecialty={navigateToSpecialty}
          />
        ) : (
          <PublicLandingPage
            onOpenLogin={() => setIsLoginModalOpen(true)}
            onOpenValidationModal={openValidationModal}
          />
        )}
        <LoginOverlay
          isOpen={isLoginModalOpen}
          onClose={() => setIsLoginModalOpen(false)}
          users={users}
          pendingCount={pendingUsers.length}
          onRegisterUser={registerUser}
          onRefreshUsers={refreshUsers}
          onLoginSuccess={handleSwitchUser}
        />
        <ValidationPageModal
          isOpen={isValidationModalOpen}
          onClose={() => setIsValidationModalOpen(false)}
          certificates={certificates}
          initialCode={validationInitialCode}
          onLookupCertificate={getCertificateById}
        />
      </div>
    );
  }

  // 2. SISTEMA INTERNO (LOGADO)
  return (
    <div className="relative min-h-screen bg-[#E5EBF1] dark:bg-slate-950 text-slate-900 dark:text-slate-200 flex flex-col font-sans antialiased selection:bg-emerald-500 selection:text-slate-950 transition-colors">
      <Header
        currentUser={currentUser}
        users={users}
        theme={theme}
        onToggleTheme={toggleTheme}
        onRoleChange={(role) => {
          const u = users.find((x) => x.role === role);
          if (u) {
            saveSessionUserId(u.id);
            setCurrentUserId(u.id);
          }
          navigateToTab('dashboard');
        }}
        onOpenNewAppointment={handleQuickNewAppointment}
        onOpenNewPatient={handleQuickNewPatient}
        onToggleChat={() => setIsChatOpen(!isChatOpen)}
        onOpenProfileModal={() => setIsProfileModalOpen(true)}
        onLogout={handleLogout}
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        pendingConfirmationsCount={pendingConfirmationsCount}
        onOpenPatientConfirmation={() => setIsPatientConfirmationOpen(true)}
        notifications={notifications}
        onMarkAllNotificationsRead={() => markAllAsRead(currentUser.id)}
        onToggleNotificationRead={toggleRead}
        onDeleteNotification={deleteNotification}
        onClearNotifications={clearNotifications}
        onSelectNotification={(notif) => {
          if (notif.linkTab) navigateToTab(notif.linkTab as ActiveTab);
        }}
      />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          activeTab={activeTab}
          onTabChange={(tab) => {
            navigateToTab(tab);
            if (typeof window !== 'undefined' && window.innerWidth < 1024) {
              setIsSidebarOpen(false);
            }
          }}
          userRole={currentUser.role}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          onOpenPendingApprovals={() => setIsPendingModalOpen(true)}
          onOpenAuditLog={() => setIsAuditModalOpen(true)}
          onOpenWhatsAppDispatch={() => setIsWhatsAppOpen(true)}
          onOpenGoogleReview={() => setIsGoogleReviewOpen(true)}
          onOpenSupabaseModal={() => setIsSupabaseModalOpen(true)}
          onOpenValidationModal={openValidationModal}
          pendingCount={pendingUsers.length}
          pendingTasksCount={(tasks || []).filter((t) => t.status === 'pendente').length}
        />

        <main className="flex-1 p-3 sm:p-5 md:p-8 pb-24 md:pb-8 max-w-7xl mx-auto w-full overflow-y-auto">
          {currentUser.role === 'patient' && activeTab !== 'online-booking' ? (
            <PatientPortal
              patients={allPatients}
              appointments={appointments}
              onGoToBooking={() => navigateToTab('online-booking')}
            />
          ) : (
            <>
              {activeTab === 'dashboard' && currentUser.role === 'admin' && (
                <AdminDashboard
                  patients={allPatients}
                  appointments={appointments}
                  userName={currentUser.name}
                  onNavigateToAgenda={() => navigateToTab('agenda')}
                  onNavigateToPatients={() => navigateToTab('pacientes')}
                  onNavigateToAnalytics={() => navigateToTab('analytics')}
                  onOpenNewAppointment={handleQuickNewAppointment}
                  onOpenNewPatient={handleQuickNewPatient}
                />
              )}

              {activeTab === 'dashboard' && currentUser.role === 'physio' && (
                <PhysioDashboard
                  patients={allPatients}
                  appointments={appointments}
                  onNavigateToAgenda={() => navigateToTab('agenda')}
                  onNavigateToPatients={() => navigateToTab('pacientes')}
                  onSelectPatient={navigateToPatientRecord}
                  onOpenNewPatient={handleQuickNewPatient}
                />
              )}

              {activeTab === 'dashboard' && currentUser.role === 'secretary' && (
                <SecretaryDashboard
                  appointments={appointments}
                  onConfirmAttendance={handleConfirmAttendance}
                  userName={currentUser.name}
                  onNavigateToAgenda={() => navigateToTab('agenda')}
                  onNavigateToPatients={() => navigateToTab('pacientes')}
                  onNavigateToTasks={() => navigateToTab('tarefas')}
                  onOpenNewAppointment={handleQuickNewAppointment}
                  onOpenNewPatient={handleQuickNewPatient}
                />
              )}

              {activeTab === 'tarefas' && (
                <TasksManagementDashboard
                  tasks={tasks}
                  currentUser={currentUser}
                  users={users}
                  patients={allPatients}
                  onAddTask={addTask}
                  onUpdateTask={updateTask}
                  onDeleteTask={deleteTask}
                  onToggleTaskStatus={toggleTaskStatus}
                />
              )}

              {activeTab === 'agenda' && (
                <AdvancedAgendaDashboard
                  onViewPatientRecord={navigateToPatientRecord}
                  externalOpenModal={openAppointmentModal}
                  onCloseExternalModal={() => setOpenAppointmentModal(false)}
                  physios={getPhysios()}
                  onGenerateCertificate={generateCertificate}
                  onOpenWhatsAppConfirmations={() => setIsWhatsAppOpen(true)}
                />
              )}

              {activeTab === 'pacientes' && (
                <PatientManagementDashboard
                  selectedPatientIdParam={selectedPatientId}
                  onSelectedPatientChange={(patientId) =>
                    navigateToTab('pacientes', { patientId })
                  }
                  externalOpenModal={openPatientModal}
                  onCloseExternalModal={() => setOpenPatientModal(false)}
                  currentUser={currentUser}
                  templates={templates}
                  onAddTemplate={addTemplate}
                  onUpdateTemplate={updateTemplate}
                  onDeleteTemplate={deleteTemplate}
                  onAddAuditLog={addAuditLog}
                  onZoomImage={() => {}}
                />
              )}

              {activeTab === 'analytics' && (
                <AnalyticsDashboard patients={allPatients} appointments={appointments} />
              )}

              {activeTab === 'equipe' && (
                <TeamManagementDashboard
                  currentUser={currentUser}
                  onSwitchUser={handleSwitchUser}
                />
              )}

              {activeTab === 'chat' && (
                <div className="rounded-3xl border border-slate-300/90 dark:border-slate-800 bg-[#F1F5F8] dark:bg-slate-900 p-8 text-center space-y-4 max-w-lg mx-auto mt-8 shadow-sm">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-600/15 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400">
                    <MessageSquare className="h-7 w-7" />
                  </div>
                  <div className="space-y-1">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                      Chat Interno da Clínica
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      Comunicação rápida e privada entre recepção, fisioterapeutas e administração.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsChatOpen(true)}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 dark:bg-emerald-500 px-5 py-2.5 text-xs font-bold text-white dark:text-slate-950 hover:bg-emerald-700 dark:hover:bg-emerald-400 transition-colors cursor-pointer"
                  >
                    <MessageSquare className="h-4 w-4" />
                    Abrir Conversas
                  </button>
                </div>
              )}

              {activeTab === 'online-booking' && <OnlineBooking />}
            </>
          )}
        </main>
      </div>

      {/* Barra inferior mobile ergonômica com acesso em 1 toque para Agendar */}
      {currentUser.role !== 'patient' && (
        <nav
          aria-label="Navegação rápida mobile"
          className="md:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-slate-300/90 dark:border-slate-800 bg-[#F1F5F8]/95 dark:bg-slate-900/95 backdrop-blur-md px-2 pt-1.5 pb-safe print:hidden shadow-[0_-4px_20px_rgba(15,23,42,0.08)]"
        >
          <div className="grid grid-cols-4 items-center gap-1 max-w-md mx-auto">
            <button
              type="button"
              onClick={() => navigateToTab('dashboard')}
              className={`flex flex-col items-center justify-center min-h-[46px] rounded-xl transition-colors cursor-pointer ${
                activeTab === 'dashboard'
                  ? 'text-emerald-700 dark:text-emerald-400 font-bold'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <LayoutDashboard className="h-5 w-5" />
              <span className="text-[10px] mt-0.5 leading-none">Início</span>
            </button>

            <button
              type="button"
              onClick={() => navigateToTab('agenda')}
              className={`flex flex-col items-center justify-center min-h-[46px] rounded-xl transition-colors cursor-pointer ${
                activeTab === 'agenda'
                  ? 'text-emerald-700 dark:text-emerald-400 font-bold'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Calendar className="h-5 w-5" />
              <span className="text-[10px] mt-0.5 leading-none">Agenda</span>
            </button>

            <button
              type="button"
              onClick={handleQuickNewAppointment}
              className="flex flex-col items-center justify-center min-h-[46px] rounded-2xl bg-emerald-600 dark:bg-emerald-500 text-white dark:text-slate-950 font-black shadow-md shadow-emerald-600/25 active:scale-95 transition-transform cursor-pointer"
              aria-label="Novo Agendamento"
            >
              <Plus className="h-5 w-5 stroke-[2.75]" />
              <span className="text-[10px] mt-0.5 leading-none">Agendar</span>
            </button>

            <button
              type="button"
              onClick={() => navigateToTab('pacientes')}
              className={`flex flex-col items-center justify-center min-h-[46px] rounded-xl transition-colors cursor-pointer ${
                activeTab === 'pacientes'
                  ? 'text-emerald-700 dark:text-emerald-400 font-bold'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Users className="h-5 w-5" />
              <span className="text-[10px] mt-0.5 leading-none">Pacientes</span>
            </button>
          </div>
        </nav>
      )}

      {/* Modais Globais */}
      <ImageZoomModal />
      <ChatDrawer
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        messages={chatMessages}
        onSendMessage={handleSendChatMessage}
        currentUser={currentUser}
      />
      <QuickPatientConfirmationModal
        isOpen={isPatientConfirmationOpen}
        onClose={() => setIsPatientConfirmationOpen(false)}
        appointments={allAppointments}
        onConfirmAttendance={handleConfirmAttendance}
        onNavigateToAgenda={() => navigateToTab('agenda')}
      />
      <SupabaseConfigModal
        isOpen={isSupabaseModalOpen}
        onClose={() => setIsSupabaseModalOpen(false)}
      />
      <WhatsAppDispatchModal
        isOpen={isWhatsAppOpen}
        onClose={() => setIsWhatsAppOpen(false)}
        patients={allPatients}
        appointments={allAppointments}
      />
      <AuditLogModal
        isOpen={isAuditModalOpen}
        onClose={() => setIsAuditModalOpen(false)}
        logs={logs}
        onClearLogs={clearAuditLogs}
        currentUser={currentUser}
      />
      <PendingApprovalsModal
        isOpen={isPendingModalOpen}
        onClose={() => setIsPendingModalOpen(false)}
        pendingUsers={pendingUsers}
        onApproveUser={approveUser}
        onRejectUser={rejectUser}
      />
      <GoogleReviewModal
        isOpen={isGoogleReviewOpen}
        onClose={() => setIsGoogleReviewOpen(false)}
      />
      <ValidationPageModal
        isOpen={isValidationModalOpen}
        onClose={() => setIsValidationModalOpen(false)}
        certificates={certificates}
        initialCode={validationInitialCode}
        onLookupCertificate={getCertificateById}
      />
      <UserProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        currentUser={currentUser}
        onUpdateProfile={(updated) => updateUser(currentUser.id, updated)}
        onChangePassword={(newPass) => changeUserPassword(currentUser.id, newPass)}
        onAddAuditLog={addAuditLog}
      />
    </div>
  );
};

export default function App() {
  return (
    <ToastProvider>
      <UserProvider>
        <AgendaProvider>
          <PatientProvider>
            <AppContent />
          </PatientProvider>
        </AgendaProvider>
      </UserProvider>
    </ToastProvider>
  );
}
