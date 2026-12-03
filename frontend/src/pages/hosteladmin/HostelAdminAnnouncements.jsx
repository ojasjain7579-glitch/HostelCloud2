import Layout from "../../components/common/Layout";
import AnnouncementBoard from "../../components/ui/AnnouncementBoard";

export default function HostelAdminAnnouncements() {
  return (
    <Layout title="Announcements">
      <AnnouncementBoard mode="hosteladmin" />
    </Layout>
  );
}
