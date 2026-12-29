import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import ForgotPassword from './pages/ForgotPassword'
import HostelPage from './pages/HostelPage'
import OwnerCta from './components/common/OwnerCta'
import OwnersPage from './pages/OwnersPage'
import VerifyPage from './pages/VerifyPage'
import ApplyHostel from './pages/ApplyHostel'
import ApplicationStatus from './pages/ApplicationStatus'

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard'
import RoomsPage from './pages/student/RoomsPage'
import MyBookings from './pages/student/MyBookings'
import MyRoom from './pages/student/MyRoom'
import RentPayment from './pages/student/RentPayment'
import ComplaintPage from './pages/student/ComplaintPage'
import NoticeBoardPage from './pages/student/NoticeBoardPage'
import StudentProfile from './pages/student/StudentProfile'
import MyVisitors from './pages/student/MyVisitors'
import RoomOffers from './pages/student/RoomOffers'
import MomentsStudent from './pages/student/Moments'

// Warden Pages
import WardenDashboard from './pages/warden/WardenDashboard'
import WardenHome from './pages/warden/WardenHome'
import ManageRoomsPro from './pages/warden/ManageRoomsPro'
import AdminHostelsBeds from './pages/admin/AdminHostelsBeds'
import ManageRoomsWarden from './pages/warden/ManageRooms'
import BookingRequests from './pages/warden/BookingRequests'
import RoomAllotment from './pages/warden/RoomAllotment'
import RentTracker from './pages/warden/RentTracker'
import ComplaintManagement from './pages/warden/ComplaintManagement'
import NoticeBoardWarden from './pages/warden/NoticeBoard'
import StudentList from './pages/warden/StudentList'
import Visitors from './pages/warden/Visitors'
import MomentsWarden from './pages/warden/Moments'

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard'
import ManageStudents from './pages/admin/ManageStudents'
import ManageWardens from './pages/admin/ManageWardens'
import WardensView from './pages/admin/WardensView'
import AdminHostels from './pages/admin/AdminHostels'
import HostelRequests from './pages/admin/HostelRequests'
import PlatformOverview from './pages/admin/PlatformOverview'
import AdminHome from './pages/admin/AdminHome'
import PaymentOverview from './pages/admin/PaymentOverview'
import RoomsOverview from './pages/admin/RoomsOverview'
import HostelAdminWardens from './pages/hosteladmin/HostelAdminWardens'
import HostelAdminHome from './pages/hosteladmin/HostelAdminHome'
import HostelAdminRent from './pages/hosteladmin/HostelAdminRent'
import HostelAdminComplaints from './pages/hosteladmin/HostelAdminComplaints'
import HostelAdminStudents from './pages/hosteladmin/HostelAdminStudents'
import HostelAdminApplications from './pages/hosteladmin/HostelAdminApplications'
import HostelAdminAnnouncements from './pages/hosteladmin/HostelAdminAnnouncements'
import MyHostel from './pages/hosteladmin/MyHostel'
import AddHostel from './pages/hosteladmin/AddHostel'
import HostelAdminEnquiries from './pages/hosteladmin/HostelAdminEnquiries'
import ManageRoomsAdmin from './pages/admin/ManageRooms'
import Reports from './pages/admin/Reports'
import ReportsHub from './pages/admin/ReportsHub'
import PaymentHistory from './pages/admin/PaymentHistory'
import ComplaintOverview from './pages/admin/ComplaintOverview'
import ComplaintsOverview from './pages/admin/ComplaintsOverview'
import Announcements from './pages/admin/Announcements'

import StudentMess from './pages/student/Mess'
import LeaveDesk from './pages/warden/LeaveDesk'
// HC-MS2
import ProtectedRoute from './components/common/ProtectedRoute'
import PageLoader from './components/common/PageLoader'
import { AuthProvider } from './context/AuthContext'
import RentTrackerPro from './pages/warden/RentTrackerPro'
import { WardenBookings, WardenVisitors, WardenComplaints, WardenLeave, WardenMess, WardenNotices } from './pages/warden/WardenDesks'
import { StudentBookings, StudentOffers, StudentComplaints, StudentVisitors, StudentNotices, StudentLeave } from './pages/student/StudentDesks'
import { WardenMoments, StudentMoments } from './components/ui/MomentsGallery'
import WardenStudents from './pages/warden/WardenStudents'
import RoomAllotmentPro from './pages/warden/RoomAllotmentPro'
import BrowseRooms from './pages/student/BrowseRooms'
import MyRoomPro from './pages/student/MyRoomPro'
import StudentMessPro from './pages/student/StudentMessPro'
import WardenMessPro from './pages/warden/WardenMessPro'
import HostelPublicPro from './pages/HostelPublicPro'

function App() {
  return (
    <AuthProvider>
      <Router>
        <PageLoader />
        <Routes>
          <Route path="/" element={<><HomePage /><OwnerCta /></>} />
          <Route path="/owners" element={<OwnersPage />} />
          <Route path="/verify" element={<VerifyPage />} />
          <Route path="/verify/:id" element={<VerifyPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/hostel/:id" element={<HostelPublicPro />} />
          <Route path="/hostel-classic/:id" element={<HostelPage />} />
          <Route path="/list-your-hostel" element={<ApplyHostel />} />
          <Route path="/application-status" element={<ApplicationStatus />} />
          <Route path="/hosteladmin/wardens" element={<ProtectedRoute role="hosteladmin"><HostelAdminWardens /></ProtectedRoute>} />
          <Route path="/hosteladmin/my-hostel" element={<ProtectedRoute role="hosteladmin"><MyHostel /></ProtectedRoute>} />
          <Route path="/hosteladmin/add-hostel" element={<ProtectedRoute role="hosteladmin"><AddHostel /></ProtectedRoute>} />
          <Route path="/hosteladmin/dashboard" element={<ProtectedRoute role="hosteladmin"><HostelAdminHome /></ProtectedRoute>} />
          <Route path="/hosteladmin/rent" element={<ProtectedRoute role="hosteladmin"><HostelAdminRent /></ProtectedRoute>} />
          <Route path="/hosteladmin/complaints" element={<ProtectedRoute role="hosteladmin"><HostelAdminComplaints /></ProtectedRoute>} />
          <Route path="/hosteladmin/students" element={<ProtectedRoute role="hosteladmin"><HostelAdminStudents /></ProtectedRoute>} />
          <Route path="/hosteladmin/applications" element={<ProtectedRoute role="hosteladmin"><HostelAdminApplications /></ProtectedRoute>} />
          <Route path="/hosteladmin/announcements" element={<ProtectedRoute role="hosteladmin"><HostelAdminAnnouncements /></ProtectedRoute>} />
          <Route path="/hosteladmin/enquiries" element={<ProtectedRoute role="hosteladmin"><HostelAdminEnquiries /></ProtectedRoute>} />
          <Route path="/hosteladmin/*" element={<Navigate to="/hosteladmin/dashboard" replace />} />

          <Route path="/student/dashboard" element={<ProtectedRoute role="student"><StudentDashboard /></ProtectedRoute>} />
          <Route path="/student/rooms" element={<ProtectedRoute role="student"><BrowseRooms /></ProtectedRoute>} />
          <Route path="/student/rooms-classic" element={<ProtectedRoute role="student"><RoomsPage /></ProtectedRoute>} />
          <Route path="/student/my-bookings" element={<ProtectedRoute role="student"><StudentBookings /></ProtectedRoute>} />
          <Route path="/student/my-room" element={<ProtectedRoute role="student"><MyRoomPro /></ProtectedRoute>} />
          <Route path="/student/my-room-classic" element={<ProtectedRoute role="student"><MyRoom /></ProtectedRoute>} />
          <Route path="/student/rent-payment" element={<ProtectedRoute role="student"><RentPayment /></ProtectedRoute>} />
          <Route path="/student/complaint" element={<ProtectedRoute role="student"><StudentComplaints /></ProtectedRoute>} />
          <Route path="/student/notice-board" element={<ProtectedRoute role="student"><StudentNotices /></ProtectedRoute>} />
          <Route path="/student/profile" element={<ProtectedRoute role="student"><StudentProfile /></ProtectedRoute>} />
          <Route path="/student/my-visitors" element={<ProtectedRoute role="student"><StudentVisitors /></ProtectedRoute>} />
          <Route path="/student/room-offers" element={<ProtectedRoute role="student"><StudentOffers /></ProtectedRoute>} />
          <Route path="/student/moments" element={<ProtectedRoute role="student"><StudentMoments /></ProtectedRoute>} />

          <Route path="/warden/dashboard" element={<ProtectedRoute role="warden"><WardenHome /></ProtectedRoute>} />
          <Route path="/warden/manage-rooms" element={<ProtectedRoute role="warden"><ManageRoomsPro /></ProtectedRoute>} />
          <Route path="/warden/manage-rooms-classic" element={<ProtectedRoute role="warden"><ManageRoomsWarden /></ProtectedRoute>} />
          <Route path="/warden/booking-requests" element={<ProtectedRoute role="warden"><WardenBookings /></ProtectedRoute>} />
          <Route path="/warden/booking-requests-classic" element={<ProtectedRoute role="warden"><BookingRequests /></ProtectedRoute>} />
          <Route path="/warden/room-allotment" element={<ProtectedRoute role="warden"><RoomAllotmentPro /></ProtectedRoute>} />
          <Route path="/warden/room-allotment-classic" element={<ProtectedRoute role="warden"><RoomAllotment /></ProtectedRoute>} />
          <Route path="/warden/rent-tracker" element={<ProtectedRoute role="warden"><RentTrackerPro /></ProtectedRoute>} />
          <Route path="/warden/rent-tracker-classic" element={<ProtectedRoute role="warden"><RentTracker /></ProtectedRoute>} />
          <Route path="/warden/complaints" element={<ProtectedRoute role="warden"><WardenComplaints /></ProtectedRoute>} />
          <Route path="/warden/complaints-classic" element={<ProtectedRoute role="warden"><ComplaintManagement /></ProtectedRoute>} />
          <Route path="/warden/notice-board" element={<ProtectedRoute role="warden"><WardenNotices /></ProtectedRoute>} />
          <Route path="/warden/notice-board-classic" element={<ProtectedRoute role="warden"><NoticeBoardWarden /></ProtectedRoute>} />
          <Route path="/warden/students" element={<ProtectedRoute role="warden"><WardenStudents /></ProtectedRoute>} />
          <Route path="/warden/students-classic" element={<ProtectedRoute role="warden"><StudentList /></ProtectedRoute>} />
          <Route path="/warden/visitors" element={<ProtectedRoute role="warden"><WardenVisitors /></ProtectedRoute>} />
          <Route path="/warden/visitors-classic" element={<ProtectedRoute role="warden"><Visitors /></ProtectedRoute>} />
          <Route path="/warden/moments" element={<ProtectedRoute role="warden"><WardenMoments /></ProtectedRoute>} />
          <Route path="/warden/moments-classic" element={<ProtectedRoute role="warden"><MomentsWarden /></ProtectedRoute>} />

          <Route path="/student/mess" element={<ProtectedRoute role="student"><StudentMessPro /></ProtectedRoute>} />
          <Route path="/student/mess-classic" element={<ProtectedRoute role="student"><StudentMess /></ProtectedRoute>} />
          <Route path="/student/leave" element={<ProtectedRoute role="student"><StudentLeave /></ProtectedRoute>} />
          <Route path="/warden/mess" element={<ProtectedRoute role="warden"><WardenMessPro /></ProtectedRoute>} />
          <Route path="/warden/leave" element={<ProtectedRoute role="warden"><WardenLeave /></ProtectedRoute>} />
          <Route path="/warden/leave-classic" element={<ProtectedRoute role="warden"><LeaveDesk /></ProtectedRoute>} />

          <Route path="/admin/dashboard" element={<ProtectedRoute role="admin"><AdminHome /></ProtectedRoute>} />
          <Route path="/admin/students" element={<Navigate to="/admin/overview" replace />} />
          <Route path="/admin/wardens" element={<ProtectedRoute role="admin"><WardensView /></ProtectedRoute>} />
          <Route path="/admin/hostels" element={<ProtectedRoute role="admin"><AdminHostelsBeds initialTab="directory" /></ProtectedRoute>} />
          <Route path="/admin/hostels-classic" element={<ProtectedRoute role="admin"><AdminHostels /></ProtectedRoute>} />
          <Route path="/admin/hostel-requests" element={<ProtectedRoute role="admin"><HostelRequests /></ProtectedRoute>} />
          <Route path="/admin/overview" element={<ProtectedRoute role="admin"><PlatformOverview /></ProtectedRoute>} />
          <Route path="/admin/rooms" element={<ProtectedRoute role="admin"><AdminHostelsBeds initialTab="beds" /></ProtectedRoute>} />
          <Route path="/admin/reports" element={<ProtectedRoute role="admin"><ReportsHub /></ProtectedRoute>} />
          <Route path="/admin/payments" element={<ProtectedRoute role="admin"><PaymentOverview /></ProtectedRoute>} />
          <Route path="/admin/complaints" element={<ProtectedRoute role="admin"><ComplaintsOverview /></ProtectedRoute>} />
          <Route path="/admin/announcements" element={<ProtectedRoute role="admin"><Announcements /></ProtectedRoute>} />
        </Routes>
      </Router>
    </AuthProvider>
  )
}

export default App




