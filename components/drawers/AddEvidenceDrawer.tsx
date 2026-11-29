
import { FileArchive } from "lucide-react"

import { Button } from "../ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "../ui/drawer"

import { ScrollArea } from "../ui/scroll-area"
import AddEvidenceForm from "../forms/AddEvidenceForm"

type Props = {
  caseId: string
  personId?: string
}

function AddEvidenceDrawer({ caseId, personId }: Props) {
  return (
    <Drawer swipeDirection="right">
      <DrawerTrigger render={<Button type="button" />}>
        <FileArchive />
        Add Evidence
      </DrawerTrigger>

      <DrawerContent className="flex h-dvh w-full flex-col sm:max-w-xl">
        <DrawerHeader className="shrink-0">
          <DrawerTitle>
            Add New Evidence
          </DrawerTitle>

          <DrawerDescription>
            Add investigation evidence, provide its source,
            and optionally upload a file to secure Cloudflare R2 storage.
          </DrawerDescription>
        </DrawerHeader>

        <ScrollArea className="min-h-0 flex-1">
          <div className="p-4 pb-8">
            <AddEvidenceForm
              caseId={caseId}
              personId={personId}
            />
          </div>
        </ScrollArea>
      </DrawerContent>
    </Drawer>
  )
}

export default AddEvidenceDrawer
