import Layout from "../../components/common/Layout";
import AnnouncementBoard from "../../components/ui/AnnouncementBoard";

export default function Announcements() {
  return (
    <Layout title="Announcements">
      <AnnouncementBoard mode="admin" />
    </Layout>
  );
}
