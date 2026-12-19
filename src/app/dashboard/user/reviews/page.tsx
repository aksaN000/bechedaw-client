import { ReviewsList } from "@/components/account/ReviewsList";
import { PageTitle } from "@/components/dashboard/ui";

export default function MyReviewsPage() {
  return (
    <>
      <PageTitle title="My Reviews" text="Reviews you wrote for delivered orders. Each order can be reviewed once." />
      <ReviewsList endpoint="/reviews/mine" mine />
    </>
  );
}
