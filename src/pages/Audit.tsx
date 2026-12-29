import { ScrollText } from "lucide-react";
import { call } from "../api-client/index.ts";
import { useInfiniteQuery } from "@tanstack/react-query";
import { Button, Loaded, PageTitle, Person } from "../components/kit";
import { describe, showValue } from "../lib/audit";
import { useDateTime } from "../lib/brand";
import { api } from "../lib/session";

export function Audit() {
  const dateTime = useDateTime();
  const audit = useInfiniteQuery({
    queryKey: ["audit", "all"],
    initialPageParam: undefined as number | undefined,
    queryFn: ({ pageParam: before }) => call(api.GET("/api/v1/audit-log", { params: { query: { before } } })),
    getNextPageParam: (page) => page.at(-1)?.id,
  });
  return (
    <>
      <PageTitle icon={ScrollText} hue="pink" description="Who changed what, and when. Entries cannot be edited or removed.">Audit log</PageTitle>
      <Loaded query={audit}>
        {({ pages }) => (
          <>
            <ul className="divide-y rounded-xl border bg-card text-sm shadow-card">
              {pages.flat().map((entry) => (
                <li key={entry.id} className="flex gap-3 px-5 py-4">
                  <Person name={entry.actor_name} size="sm" />
                  <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap justify-between gap-x-4">
                    <span className="font-medium">{describe(entry)}</span>
                    <span className="text-xs text-muted-foreground">
                      {entry.actor_code}, {dateTime(entry.at)}
                    </span>
                  </div>
                  {entry.old && entry.new && (
                    <ul className="mt-1.5 break-words text-muted-foreground">
                      {Object.keys(entry.new).map((field) => (
                        <li key={field}>
                          {field.replaceAll("_", " ")}: {showValue(entry.old?.[field])} → {showValue(entry.new?.[field])}
                        </li>
                      ))}
                    </ul>
                  )}
                  </div>
                </li>
              ))}
            </ul>
            {audit.hasNextPage && (
              <Button variant="outline" className="mt-4" busy={audit.isFetchingNextPage} onClick={() => audit.fetchNextPage()}>
                Show older
              </Button>
            )}
          </>
        )}
      </Loaded>
    </>
  );
}
