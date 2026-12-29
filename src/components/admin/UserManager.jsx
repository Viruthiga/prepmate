import { QueryState } from "@/components/common/QueryState";
import { Button } from "@/components/ui/button";
import { useAdminAction, useAdminUsers } from "@/hooks/useApi";
import { adminService } from "@/services/adminService";
import { AdminTable } from "./AdminTable";
import { DeleteButton } from "./RowActions";

const columns = [
  {
    header: "Student",
    cell: (user) => (
      <>
        <p className="whitespace-nowrap font-semibold">{user.fullName}</p>
        <p className="text-muted-foreground">{user.email}</p>
      </>
    ),
  },
  { header: "College", cell: (user) => <p className="min-w-44">{user.college}</p> },
  { header: "Degree", cell: (user) => <p className="min-w-36">{user.degree}</p> },
  { header: "Graduates", cell: (user) => user.graduationYear },
  {
    header: "Status",
    cell: (user) => (
      <span
        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
          user.status === "active"
            ? "bg-success-soft text-success"
            : "bg-destructive-soft text-destructive"
        }`}
      >
        {user.status === "active" ? "Active" : "Suspended"}
      </span>
    ),
  },
];

export function UserManager() {
  const users = useAdminUsers();
  const setStatus = useAdminAction(
    ({ id, status }) => adminService.updateUser(id, { status }),
    "Student updated",
  );
  const remove = useAdminAction(adminService.deleteUser, "Student deleted");

  return (
    <QueryState query={users}>
      {(rows) => (
        <AdminTable
          rows={rows}
          columns={columns}
          searchLabel="Search students"
          searchText={(user) => `${user.fullName} ${user.email} ${user.college} ${user.degree}`}
          emptyTitle="No students have registered yet"
          actions={(user) => {
            const suspended = user.status !== "active";
            return (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={setStatus.isPending}
                  aria-label={`${suspended ? "Reactivate" : "Suspend"} ${user.fullName}`}
                  onClick={() =>
                    setStatus.mutate({ id: user.id, status: suspended ? "active" : "suspended" })
                  }
                >
                  {suspended ? "Reactivate" : "Suspend"}
                </Button>
                <DeleteButton
                  name={user.fullName}
                  warning="Their account and progress will be removed. This can't be undone."
                  onConfirm={() => remove.mutate(user.id)}
                />
              </>
            );
          }}
        />
      )}
    </QueryState>
  );
}
