"use client"

import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Crown, Users, DollarSign, UtensilsCrossed, UserCheck, Briefcase, BarChart3 } from "lucide-react"

const roles = [
  {
    id: "super_admin",
    name: "Super Admin",
    icon: Crown,
    color: "bg-yellow-600 hover:bg-yellow-700",
    path: "/super-admin/dashboard"
  },
  {
    id: "admin",
    name: "Admin",
    icon: Users,
    color: "bg-blue-600 hover:bg-blue-700",
    path: "/admin/dashboard"
  },
  {
    id: "manager",
    name: "Manager",
    icon: Briefcase,
    color: "bg-green-600 hover:bg-green-700",
    path: "/manager/dashboard"
  },
  {
    id: "cashier",
    name: "Cashier",
    icon: DollarSign,
    color: "bg-purple-600 hover:bg-purple-700",
    path: "/cashier/dashboard"
  },
  {
    id: "gre",
    name: "GRE",
    icon: UserCheck,
    color: "bg-indigo-600 hover:bg-indigo-700",
    path: "/gre/dashboard"
  },
  {
    id: "hr",
    name: "HR",
    icon: Users,
    color: "bg-pink-600 hover:bg-pink-700",
    path: "/hr/dashboard"
  },
  {
    id: "fnb",
    name: "F&B Manager",
    icon: UtensilsCrossed,
    color: "bg-orange-600 hover:bg-orange-700",
    path: "/fnb/dashboard"
  }
]

export default function LoginPage() {
  const router = useRouter()

  const handleRoleClick = (path: string) => {
    router.push(path)
  }

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
      <Card className="w-full max-w-4xl bg-gray-800 border-gray-700">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-yellow-600 rounded-full flex items-center justify-center">
              <Crown className="w-8 h-8 text-gray-900" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold text-yellow-400">
            Poker Room Staff Portal
          </CardTitle>
          <p className="text-gray-400 text-sm mt-2">
            Select your role to access your dashboard
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {roles.map((role) => {
              const Icon = role.icon
              return (
                <Button
                  key={role.id}
                  onClick={() => handleRoleClick(role.path)}
                  className={`${role.color} text-white h-auto py-8 flex flex-col items-center justify-center space-y-3`}
                >
                  <Icon className="w-8 h-8" />
                  <span className="text-lg font-semibold">{role.name}</span>
                </Button>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
