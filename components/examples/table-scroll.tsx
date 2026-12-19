import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

const servers = [
  { name: "api-east-1", region: "US East (Virginia)", cpu: "42%", memory: "6.1 of 16 GB", disk: "120 of 500 GB", uptime: "41 days" },
  { name: "api-west-2", region: "US West (Oregon)", cpu: "18%", memory: "3.4 of 16 GB", disk: "96 of 500 GB", uptime: "12 days" },
  { name: "worker-eu-1", region: "Europe (Frankfurt)", cpu: "77%", memory: "13.2 of 16 GB", disk: "310 of 500 GB", uptime: "88 days" },
]

/** More columns than fit: the table scrolls sideways inside its box, which a keyboard can reach and scroll. */
export default function TableScroll() {
  return (
    <div className="w-full max-w-sm rounded-lg border">
      <Table>
        <TableCaption className="mt-0 border-t p-2">Servers and their load.</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Server</TableHead>
            <TableHead>Region</TableHead>
            <TableHead className="text-end">CPU</TableHead>
            <TableHead className="text-end">Memory</TableHead>
            <TableHead className="text-end">Disk</TableHead>
            <TableHead className="text-end">Uptime</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {servers.map((server) => (
            <TableRow key={server.name}>
              <TableCell className="font-medium">{server.name}</TableCell>
              <TableCell>{server.region}</TableCell>
              <TableCell className="text-end tabular-nums">{server.cpu}</TableCell>
              <TableCell className="text-end tabular-nums">{server.memory}</TableCell>
              <TableCell className="text-end tabular-nums">{server.disk}</TableCell>
              <TableCell className="text-end tabular-nums">{server.uptime}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
