"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { FileText, Upload, Eye, Download } from "lucide-react"

type Staff = {
  id: string
  fullName: string
  role?: string
}

type Props = {
  staff?: Staff
}

export default function StaffDocumentManagement({ staff }: Props) {
  const [file, setFile] = useState<File | null>(null)
  const [description, setDescription] = useState("")

  const docs = [
    { id: "1", employee: staff?.fullName || "Amit Sharma", type: "ID Proof", file: "id_proof.pdf", date: "2025-09-15", status: "Approved" },
    { id: "2", employee: staff?.fullName || "Amit Sharma", type: "Contract", file: "contract.pdf", date: "2025-09-20", status: "Pending" },
  ]

  return (
    <div className="space-y-4">
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-white flex items-center gap-2">
              <FileText className="w-5 h-5" />
              {staff ? `Documents • ${staff.fullName}` : "HR Documents"}
            </CardTitle>
          </div>
          <div className="flex items-center gap-2">
            <Label htmlFor="docFile" className="sr-only">Upload</Label>
            <Input id="docFile" type="file" className="bg-gray-700 border-gray-600 text-white" onChange={e => setFile(e.target.files?.[0] || null)} />
            <Input placeholder="Description (optional)" value={description} onChange={(e) => setDescription(e.target.value)} className="bg-gray-700 border-gray-600 text-white" />
            <Button className="bg-yellow-500 hover:bg-yellow-600 text-black">
              <Upload className="w-4 h-4 mr-2" />
              Upload
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-gray-700">
                  <TableHead className="text-gray-300">Employee</TableHead>
                  <TableHead className="text-gray-300">Type</TableHead>
                  <TableHead className="text-gray-300">File</TableHead>
                  <TableHead className="text-gray-300">Date</TableHead>
                  <TableHead className="text-gray-300">Status</TableHead>
                  <TableHead className="text-gray-300">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {docs.map((d, idx) => (
                  <TableRow key={d.id} className="border-gray-700">
                    <TableCell className="text-white font-medium">{d.employee}</TableCell>
                    <TableCell className="text-gray-300">{d.type}</TableCell>
                    <TableCell className="text-gray-300">{d.file}</TableCell>
                    <TableCell className="text-gray-300">{d.date}</TableCell>
                    <TableCell>
                      <Badge variant={idx % 3 === 0 ? 'default' : idx % 3 === 1 ? 'secondary' : 'destructive'}>{d.status}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button size="sm" variant="outline"><Eye className="w-3 h-3" /></Button>
                        <Button size="sm" variant="outline"><Download className="w-3 h-3" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}


