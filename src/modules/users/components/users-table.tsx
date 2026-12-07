import Button from "@/components/custom/custom-button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { AdminUserSummary } from "../schema";
import { UserRoleBadge } from "./user-role-badge";

type UsersTableProps = {
  users: AdminUserSummary[];
  onViewUser: (user: AdminUserSummary) => void;
};

export function UsersTable({ users, onViewUser }: UsersTableProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-divider bg-study-paper">
      <Table className="min-w-[40rem]">
        <caption className="sr-only">Lematric student and admin accounts</caption>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[22%]">Name</TableHead>
            <TableHead className="w-[29%]">Email</TableHead>
            <TableHead className="w-[18%]">Role</TableHead>
            <TableHead>Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => (
            <TableRow key={user.id} className="hover:bg-quiet-mist/35">
              <TableCell className="font-semibold">
                {user.name?.trim() || "Name unavailable"}
              </TableCell>
              <TableCell className="break-all">{user.email}</TableCell>
              <TableCell>
                <UserRoleBadge role={user.role} />
              </TableCell>
              <TableCell>
                <Button
                  type="button"
                  variant="ghost"
                  className="h-auto px-0 py-1 font-normal text-foreground hover:bg-transparent hover:underline"
                  aria-label={`View details for ${user.name?.trim() || user.email}`}
                  onClick={() => onViewUser(user)}
                >
                  View details
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
