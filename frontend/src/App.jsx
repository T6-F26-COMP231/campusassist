
import { useCallback, useState } from 'react';
import RequestHelp from './pages/RequestHelp';
import GuestRequest from './pages/GuestRequest';
import AcceptRequest from './pages/AcceptRequest';
import DirectionsToUser from './pages/DirectionsToUser';
import OpenRequests from './pages/OpenRequests';
import AccessibleFacilities from './pages/AccessibleFacilities';
import SearchLocation from './pages/SearchLocation';
import DirectorySearch from './pages/DirectorySearch';
import { STAFF_VIEW } from './lib/directory';
import ResourceOffices from './pages/ResourceOffices';
import AccessibleEntrances from './pages/AccessibleEntrances';
import EventSearch from './pages/EventSearch';
import VisitorHome from './pages/VisitorHome';
import StepByStepDirections from './pages/StepByStepDirections';
import RequestStatus from './pages/RequestStatus';
import AccessibilityFeatures from './pages/AccessibilityFeatures';
import ReportBarrier from './pages/ReportBarrier';
import AdminHome from './pages/AdminHome';
import EditDirectoryEntry from './pages/EditDirectoryEntry';
import StaffHome from './pages/StaffHome';
import { barrierReturn } from './lib/staffHome';
import ReviewReports from './pages/ReviewReports';
import AddHelper from './pages/AddHelper';
import DeactivateHelper from './pages/DeactivateHelper';
import {
  approveReport,
  rejectReport,
  resolveBarrierReport
} from './lib/barrierReports';
import { mergePendingReports } from './lib/pendingReports';
import { approveBarrierReport, rejectBarrierReport } from './lib/reviewDecisions';
import Home from './pages/Home';
import BookHelper from './pages/BookHelper';
import HelperSchedule from './pages/HelperSchedule';
import MyBookings from './pages/MyBookings';
import './pages/RequestHelp.css';

// Story 11: Keep the submitted request id for this browser tab, so a reload still finds it.
const REQUEST_ID_KEY = 'campusassist.requestId';

const savedRequestId = () => {
  try {
    return window.sessionStorage.getItem(REQUEST_ID_KEY) || null;
  } catch {
    return null;
  }
};

const saveRequestId = (id) => {
  try {
    if (id) window.sessionStorage.setItem(REQUEST_ID_KEY, id);
  } catch {
    // Not remembered; the app still works.
  }
};

export default function App() {
  const [page, setPage] = useState('home');
  const [selected, setSelected] = useState(null);

  // Story 12 and 24: Store reports displayed during this visit.
  const [barrierReports, setBarrierReports] = useState([]);

  // Story 24: Merge pending reports retrieved from the backend.
  const addLoadedReports = useCallback(
    (loaded) =>
      setBarrierReports((list) =>
        mergePendingReports(list, loaded)
      ),
    []
  );

  // Story 11: Messages the Campus User wrote to their helper, kept per request for this visit.
  const [messagesByRequest, setMessagesByRequest] = useState({});

  // Story 10: Remember the submitted help request.
  const [submittedRequestId, setSubmittedRequestId] = useState(savedRequestId);
  const [barrierFrom, setBarrierFrom] = useState('home');

  // Story 43: Bookings saved during this visit, so My Bookings can cancel one.
  const [bookings, setBookings] = useState([]);

  // Story 32: The event room chosen as the directions destination.
  const [routeTo, setRouteTo] = useState('');

  const goHome = () => {
    setSelected(null);
    setRouteTo('');
    setPage('home');
  };

  const goStaff = () => setPage('staff');

  // Story 6, 7, 31 and 32: Open directions, with an optional destination.
  const openDirections = (placeId = '') => {
    setRouteTo(placeId);
    setPage('route');
  };



  // Story 8: Submit a help request.
  if (page === 'help') {
    return (
      <RequestHelp
        onBack={goHome}
        onRequestCreated={(requestId) => {
          setSubmittedRequestId(requestId);
          saveRequestId(requestId);   // ← add this line
        }}
        onSubmitted={(requestId) => {
          setSubmittedRequestId(requestId);
          saveRequestId(requestId);   // ← add this line
          setPage('status');
        }}
      />
    );
  }

  // Story 34 (#334): A guest request opens on My Help Request Status. No account is required.
  if (page === 'guest') {
    return (
      <GuestRequest
        onBack={goHome}
        onCreated={(requestId) => {
          setSubmittedRequestId(requestId);
          saveRequestId(requestId);
        }}
        onViewStatus={(requestId) => {
          if (requestId) {
            setSubmittedRequestId(requestId);
            saveRequestId(requestId);
          }
          setPage('status');
        }}
      />
    );
  }

  // Story 39: Book a helper for later.
  if (page === 'book') {
    return (
      <BookHelper
        onBack={goHome}
        onSaved={(booking) => {
          setBookings((list) => {
            const id = booking.id || `booking-${list.length + 1}`;
            return [...list, { ...booking, id }];
          });
        }}
      />
    );
  }

  // Story 43: Cancel a booking from My Bookings.
  if (page === 'bookings') {
    return (
      <MyBookings
        bookings={bookings}
        onChange={setBookings}
        onBack={goHome}
      />
    );
  }

  // Story 41: The helper's assigned bookings.
  if (page === 'schedule') {
    return <HelperSchedule onBack={goHome} />;
  }

  // Story 19: Directions to the selected user.
  if (page === 'directions' && selected) {
    return (
      <DirectionsToUser
        request={selected}
        onBack={() => setPage('accept')}
      />
    );
  }

  // Story 18: Accept a help request.
  if (page === 'accept' && selected) {
    return (
      <AcceptRequest
        request={selected}
        onBack={() => setPage('open')}
        onDirections={() => setPage('directions')}
      />
    );
  }

  // Story 3: Accessible facilities.
  if (page === 'facilities') {
    return <AccessibleFacilities onBack={goHome} />;
  }

  // Story 24: Administrator home.
  if (page === 'admin') {
    return (
      <AdminHome
        onBack={goHome}
        reports={barrierReports}
        onReviewReports={() => setPage('reports')}
        onAddHelper={() => setPage('add-helper')}
        onDeactivateHelper={() => setPage('deactivate-helper')}
        onEditDirectory={() => setPage('edit-directory')}
      />
    );
  }

  // Story 30: Administrator updates an existing faculty office.
  if (page === 'edit-directory') {
    return <EditDirectoryEntry onBack={() => setPage('admin')} />;
  }

  // Story 28: Add a helper account.
  if (page === 'add-helper') {
    return <AddHelper onBack={() => setPage('admin')} />;
  }

  // Story 29: Deactivate a helper account.
  if (page === 'deactivate-helper') {
    return <DeactivateHelper onBack={() => setPage('admin')} />;
  }

  // Story 24, 25, 26 and 27: Review barrier reports.
  if (page === 'reports') {
    return (
      <ReviewReports
        onBack={() => setPage('admin')}
        reports={barrierReports}
        onLoaded={addLoadedReports}
        onApprove={async (reportId) => {
          const result = approveReport(barrierReports, reportId);
          if (!result.ok) return result;

          // Issue #82: change the list only after the backend has saved the approval.
          const saved = await approveBarrierReport(reportId);
          if (!saved.ok) return saved;

          setBarrierReports((list) => approveReport(list, reportId).reports ?? list);
          return result;
        }}
        onReject={async (reportId) => {
          const result = rejectReport(barrierReports, reportId);
          if (!result.ok) return result;

          // Issue #82: change the list only after the backend has saved the rejection.
          const saved = await rejectBarrierReport(reportId);
          if (!saved.ok) return saved;

          setBarrierReports((list) => rejectReport(list, reportId).reports ?? list);
          return result;
        }}
        onResolve={async (reportId) => {
          // Story 27: Save resolution through the backend.
          const result = await resolveBarrierReport(reportId);

          if (result.ok) {
            setBarrierReports((list) =>
              list.map((report) =>
                report.id === reportId
                  ? {
                    ...report,
                    status: result.report?.status || 'Resolved'
                  }
                  : report
              )
            );
          }

          return result;
        }}
      />
    );
  }

  // Story 35: Faculty Staff start at Staff Home.
  if (page === 'staff') {
    return (
      <StaffHome
        onBack={goHome}
        actions={{
          directory: () => setPage('staff-directory'),
          reportBarrier: () => {
            setBarrierFrom('staff');
            setPage('barrier');
          },
        }}
      />
    );
  }

  // Story 35: The colleague directory opens in one step from Staff Home.
  if (page === 'staff-directory') {
    return <DirectorySearch onBack={goStaff} view={STAFF_VIEW} />;
  }

  // Story 12 and 38: Submit barrier reports.
  if (page === 'barrier') {
    return (
      <ReportBarrier
        onBack={() => setPage(barrierReturn(barrierFrom).page)}
        onHome={() => setPage(barrierReturn(barrierFrom).page)}
        backLabel={barrierReturn(barrierFrom).label}
        reportCount={barrierReports.length}
        onReported={(report) =>
          setBarrierReports((list) => [...list, report])
        }
      />
    );
  }

  // Story 6 and 7: Campus directions.
  if (page === 'route') {
    return <StepByStepDirections onBack={goHome} destination={routeTo} />;
  }
  if (page?.startsWith('office-route:')) {
    return <StepByStepDirections initialTo={page.slice('office-route:'.length)} onBack={() => setPage('offices')} />;
  }

  // Story 2: Search for campus locations.
  if (page === 'search') {
    return <SearchLocation onBack={goHome} />;
  }

  // Story 32: Find the room for an event.
  if (page === 'event') {
    return (
      <EventSearch
        onBack={goHome}
        onChooseRoom={(placeId) => openDirections(placeId)}
      />
    );
  }

  // Story 31: The Visitor home, with no account.
  if (page === 'visitor') {
    return (
      <VisitorHome
        onBack={goHome}
        actions={{
          getDirections: () => openDirections(),
          facilities: () => setPage('facilities'),
        }}
      />
    );
  }

  // Story 34: A Visitor asks for help without an account.
  if (page === 'guest') {
    return (
      <GuestRequest
        onBack={goHome}
        onCreated={(requestId) => {
          setSubmittedRequestId(requestId);
          saveRequestId(requestId);
        }}
        onViewStatus={(requestId) => {
          if (requestId) {
            setSubmittedRequestId(requestId);
            saveRequestId(requestId);
          }
          setPage('status');
        }}
      />
    );
  }

  // Story 14: Look up a faculty member's office.
  if (page === 'directory') {
    return <DirectorySearch onBack={goHome} />;
  }

  // Story 36: A Faculty Staff member looks up a colleague's office.
  if (page === 'colleague') {
    return <DirectorySearch onBack={goHome} view={STAFF_VIEW} />;
  }

  // Story 15: Find a campus resource office.
  if (page === 'offices') {
    return <ResourceOffices onBack={goHome} onOpenLocation={(id) => setPage(`office-route:${id}`)} />;
  }

  // Story 33: Find an accessible entrance.
  if (page === 'entrances') {
    return <AccessibleEntrances onBack={goHome} />;
  }

  // Story 4: Destination accessibility information.
  if (page === 'features') {
    return <AccessibilityFeatures onBack={goHome} />;
  }

  // Story 17: Open help requests.
  if (page === 'open') {
    return (
      <OpenRequests
        onBack={goHome}
        onAccept={(request) => {
          setSelected(request);
          setPage('accept');
        }}
      />
    );
  }

  // Story 10: Help request status.
  if (page === 'status') {
    return (
      <RequestStatus
        onBack={goHome}
        requestId={submittedRequestId}
        messages={messagesByRequest[submittedRequestId] ?? []}
        onSendMessages={(thread) =>
          setMessagesByRequest((all) => ({ ...all, [submittedRequestId]: thread }))
        }
      />
    );
  }

  return (
    <Home
      actions={{
        requestHelp: () => setPage('help'),
        requestStatus: () => setPage('status'),
        guest: () => setPage('guest'),
        bookHelper: () => setPage('book'),
        myBookings: () => setPage('bookings'),
        getDirections: () => openDirections(),
        searchLocation: () => setPage('search'),
        directory: () => setPage('directory'),
        offices: () => setPage('offices'),
        entrances: () => setPage('entrances'),
        colleague: () => setPage('colleague'),
        searchEvent: () => setPage('event'),
        visitor: () => setPage('visitor'),
        facilities: () => setPage('facilities'),
        features: () => setPage('features'),
        reportBarrier: () => {
          setBarrierFrom('home');
          setPage('barrier');
        },
        staffHome: () => setPage('staff'),
        openRequests: () => setPage('open'),
        helperSchedule: () => setPage('schedule'),
        admin: () => setPage('admin'),
      }}
    />
  );
}
