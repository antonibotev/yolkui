import { Pagination } from "@/components/ui/pagination"

/** Give it how many pages there are; it draws the row and keeps its width. */
export default function PaginationDemo() {
  return <Pagination defaultPage={10} total={20} />
}
