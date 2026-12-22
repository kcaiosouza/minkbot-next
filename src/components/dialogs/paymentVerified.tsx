import { FaCircleCheck } from "react-icons/fa6";

import { useMediaQuery } from "@/hooks/use-media-query"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"

type PaymentPIXProps = {
  title: string;
  isOpen: boolean;
  /** O que foi liberado, ex.: "MinkBot Full". */
  productName: string;
  message: string;
  onOpenChange: (open: boolean) => void;
}

export default function PaymentVerified({title, isOpen, onOpenChange, productName, message}: PaymentPIXProps) {
  const isDesktop = useMediaQuery('(min-width: 768px)');

  if (isDesktop) {
    return (
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="font-bold text-2xl text-[#142F54]">{title}</DialogTitle>
          </DialogHeader>
          <div className="bg-[#142F54] w-full rounded-lg relative flex items-center justify-center pb-4 mt-8">
            <FaCircleCheck className="absolute -top-2 left-1/2 -translate-x-1/2" fill="#39B00A" size={28} />
            <div className="flex flex-col px-4">
              <h2 className="text-center text-[#EAEBFF] text-xl mt-5">Liberado no grupo:<br/><b className="text-2xl">{productName}</b></h2>
              <span className="text-[#EAEBFF] text-center mt-6">{message}</span>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Drawer open={isOpen} onOpenChange={onOpenChange}>
      <DrawerContent>
        <DrawerHeader className="text-left">
          <DrawerTitle className="font-bold text-2xl text-[#142F54]">{title}</DrawerTitle>
        </DrawerHeader>
        <div className="pt-8 flex w-full">
          <div className="bg-[#142F54] w-full rounded-t-lg relative flex items-center justify-center pb-4">
            <FaCircleCheck className="absolute -top-2 left-1/2 -translate-x-1/2" fill="#39B00A" size={28} />
            <div className="flex flex-col px-4">
              <h2 className="text-center text-[#EAEBFF] text-xl mt-5">Liberado no grupo:<br/><b className="text-2xl">{productName}</b></h2>
              <span className="text-[#EAEBFF] text-center mt-6">{message}</span>
            </div>
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  )
}