import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Building2, MapPin } from "lucide-react";
import { CompanyMark } from "@/components/companies/CompanyMark";
import { PageHeader } from "@/components/common/PageHeader";
import { QueryState } from "@/components/common/QueryState";
import { StateMessage } from "@/components/common/StateMessage";
import { useCompanies } from "@/hooks/useApi";
import { pageHead } from "@/lib/pageHead";

export const Route = createFileRoute("/_workspace/companies/")({
  head: () =>
    pageHead(
      "Company preparation",
      "Hiring rounds and practice for TCS, Infosys, Wipro, Accenture and Cognizant.",
    ),
  component: CompaniesPage,
});

function CompaniesPage() {
  const companies = useCompanies();
  return (
    <>
      <PageHeader
        title="Company preparation"
        description="Choose a company to see its rounds and practise the questions that suit it."
      />
      <QueryState
        query={companies}
        isEmpty={(list) => list.length === 0}
        empty={
          <StateMessage
            icon={Building2}
            title="No companies yet"
            description="Companies will appear here once they are added."
          />
        }
      >
        {(list) => (
          <ul className="grid gap-4 md:grid-cols-2">
            {list.map((company) => (
              <li key={company.id}>
                <Link
                  to="/companies/$companyId"
                  params={{ companyId: company.id }}
                  className="group flex h-full flex-col rounded-xl border bg-card p-6 shadow-card transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <div className="flex items-center gap-4">
                    <CompanyMark name={company.name} />
                    <div className="min-w-0 flex-1">
                      <h2 className="text-xl font-semibold">{company.name}</h2>
                      <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                        <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                        <span className="truncate">{company.headquarters}</span>
                      </p>
                    </div>
                    <ArrowRight
                      className="size-5 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-4 text-pretty text-muted-foreground">{company.summary}</p>
                  <p className="mt-4 text-sm">
                    <span className="font-semibold">Roles:</span> {company.roles.join(", ")}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </QueryState>
    </>
  );
}
