"use client"

import { useState, useEffect } from "react"
import { Download, Settings, DollarSign, Users, Table as TableIcon, TrendingUp, Calendar, Trophy, FileText, AlertCircle } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ToastProvider, useToast } from "@/components/ui/toast"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { dashboardApi } from "@/lib/api"
import { DateRangePicker, StatsGrid, LoadingSpinner } from "@/components/common"

function ReportsPageContent() {
  const { showToast } = useToast()
  const [loading, setLoading] = useState(true)
  const [dashboardSummary, setDashboardSummary] = useState<any>(null)
  const [cashierReport, setCashierReport] = useState<any>(null)
  const [revenueReport, setRevenueReport] = useState<any>(null)
  const [playerReport, setPlayerReport] = useState<any>(null)
  const [tableReport, setTableReport] = useState<any>(null)
  const [tournamentReport, setTournamentReport] = useState<any>(null)
  const [expensesReport, setExpensesReport] = useState<any>(null)
  
  // Date range state
  const [dateRange, setDateRange] = useState({
    from: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 7 days ago
    to: new Date().toISOString().split('T')[0] // today
  })
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  
  // Dialog states
  const [showCustomReportDialog, setShowCustomReportDialog] = useState(false)
  const [customReportType, setCustomReportType] = useState<string>('revenue')

  useEffect(() => {
    fetchReports()
  }, [dateRange, selectedDate])

  const fetchReports = async () => {
    setLoading(true)
    
    // Fetch dashboard summary
    try {
      const summary = await dashboardApi.getDashboardSummary()
      setDashboardSummary(summary)
    } catch (error: any) {
      console.warn('Dashboard summary API error:', error.message || error)
      // Silently fail - use default values
    }

    // Fetch cashier daily report
    try {
      const cashier = await dashboardApi.getCashierDailyReport(selectedDate)
      setCashierReport(cashier)
    } catch (error: any) {
      console.warn('Cashier report API error:', error.message || error)
      // Silently fail - report will not be displayed
    }

    // Fetch revenue report
    try {
      const revenue = await dashboardApi.getRevenueReport(dateRange.from, dateRange.to)
      setRevenueReport(revenue)
    } catch (error: any) {
      console.warn('Revenue report API error:', error.message || error)
      // Set empty revenue report structure if API fails
      setRevenueReport({
        from: dateRange.from,
        to: dateRange.to,
        totalRevenue: '0',
        totalRake: '0',
        totalBuyIns: '0',
        totalCashOuts: '0',
        dailyBreakdown: []
      })
    }

    // Fetch player activity report
    try {
      const players = await dashboardApi.getPlayerActivityReport(dateRange.from, dateRange.to)
      setPlayerReport(players)
    } catch (error: any) {
      console.warn('Player report API error:', error.message || error)
      // Silently fail - use default values
    }

    // Fetch table performance report
    try {
      const tables = await dashboardApi.getTablePerformanceReport(dateRange.from, dateRange.to)
      setTableReport(tables)
    } catch (error: any) {
      console.warn('Table report API error:', error.message || error)
      // Silently fail - use default values
    }

    // Fetch tournament report
    try {
      const tournaments = await dashboardApi.getTournamentReport(dateRange.from, dateRange.to)
      setTournamentReport(tournaments)
    } catch (error: any) {
      console.warn('Tournament report API error:', error.message || error)
      // Silently fail - report will not be displayed
    }

    // Fetch expenses report
    try {
      const expenses = await dashboardApi.getExpensesReport(dateRange.from, dateRange.to)
      setExpensesReport(expenses)
    } catch (error: any) {
      console.warn('Expenses report API error:', error.message || error)
      // Silently fail - report will not be displayed
    }

    setLoading(false)
  }

  const handleDownloadReport = () => {
    showToast('info', 'Downloading full day report...')
    // TODO: Implement actual download functionality
  }

  const handleCustomReports = () => {
    setShowCustomReportDialog(true)
  }

  const handleGenerateCustomReport = async () => {
    try {
      let reportData = null
      switch (customReportType) {
        case 'revenue':
          reportData = await dashboardApi.getRevenueReport(dateRange.from, dateRange.to)
          break
        case 'players':
          reportData = await dashboardApi.getPlayerActivityReport(dateRange.from, dateRange.to)
          break
        case 'tables':
          reportData = await dashboardApi.getTablePerformanceReport(dateRange.from, dateRange.to)
          break
        case 'tournaments':
          reportData = await dashboardApi.getTournamentReport(dateRange.from, dateRange.to)
          break
        case 'expenses':
          reportData = await dashboardApi.getExpensesReport(dateRange.from, dateRange.to)
          break
        case 'cashier':
          reportData = await dashboardApi.getCashierDailyReport(selectedDate)
          break
      }
      showToast('success', 'Custom report generated successfully')
      setShowCustomReportDialog(false)
      // TODO: Display or download the report
      console.log('Generated report data:', reportData)
    } catch (error: any) {
      console.error('Failed to generate custom report:', error)
      showToast('error', error.message || 'Failed to generate custom report. The API may not be implemented yet.')
    }
  }

  // Calculate revenue trend from daily breakdown
  const revenueTrend = revenueReport?.dailyBreakdown?.slice(-7).map((day: any) => {
    const date = new Date(day.date)
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    return {
      day: dayNames[date.getDay()],
      amount: typeof day.revenue === 'string' ? parseFloat(day.revenue) / 100 : day.revenue / 100
    }
  }) || []

  // Calculate totals from reports
  const totalRevenue = revenueReport?.totalRevenue 
    ? (typeof revenueReport.totalRevenue === 'string' ? parseFloat(revenueReport.totalRevenue) / 100 : revenueReport.totalRevenue / 100)
    : (dashboardSummary?.dailyRevenue 
      ? (typeof dashboardSummary.dailyRevenue === 'string' ? parseFloat(dashboardSummary.dailyRevenue) / 100 : dashboardSummary.dailyRevenue / 100)
      : 0)

  const activePlayers = dashboardSummary?.onlinePlayers || playerReport?.activePlayers || 0
  const activeTables = dashboardSummary?.activeTables || tableReport?.tableBreakdown?.filter((t: any) => t.hoursActive > 0).length || 0
  const totalTransactions = cashierReport?.transactionCount || 0

  const playerStats = {
    total: playerReport?.totalPlayers || 0,
    active: playerReport?.activePlayers || activePlayers,
    activityRate: playerReport?.totalPlayers 
      ? ((playerReport.activePlayers / playerReport.totalPlayers) * 100).toFixed(1)
      : '0.0'
  }

  const tableStats = {
    total: tableReport?.tableBreakdown?.length || dashboardSummary?.totalStaff || 0,
    active: activeTables,
    utilizationRate: tableReport?.tableBreakdown?.length
      ? ((activeTables / tableReport.tableBreakdown.length) * 100).toFixed(1)
      : '0.0'
  }

  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen bg-gray-900">
      {/* Header */}
      <div className="bg-gray-900 px-6 py-6 border-b" style={{ borderColor: '#2A2A2A' }}>
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold" style={{ color: '#F8FAFC' }}>Reports & Analytics</h1>
          <div className="flex items-center space-x-3">
            <Button
              className="bg-purple-600 hover:bg-purple-700 text-white"
              onClick={handleDownloadReport}
            >
              <Download className="w-4 h-4 mr-2" />
              Download Full Day Report
            </Button>
            <Button
              className="bg-purple-600 hover:bg-purple-700 text-white"
              onClick={handleCustomReports}
            >
              <Settings className="w-4 h-4 mr-2" />
              Custom Reports
            </Button>
          </div>
          </div>
        </div>

      <main className="p-6">
        {/* Date Range Selector */}
        <DateRangePicker
          from={dateRange.from}
          to={dateRange.to}
          onFromChange={(date) => setDateRange({ ...dateRange, from: date })}
          onToChange={(date) => setDateRange({ ...dateRange, to: date })}
          onRefresh={fetchReports}
          isLoading={loading}
          showSingleDate={true}
          singleDate={selectedDate}
          onSingleDateChange={setSelectedDate}
          singleDateLabel="Daily Report Date:"
          className="mb-6"
        />

        {loading ? (
          <LoadingSpinner size="md" className="py-12" />
        ) : (
          <>
            {/* Key Metrics Cards */}
            <StatsGrid
              stats={[
                {
                  label: 'Total Revenue',
                  value: `₹${totalRevenue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
                  icon: <div className="w-12 h-12 rounded-lg bg-green-600 flex items-center justify-center"><DollarSign className="w-6 h-6 text-white" /></div>
                },
                {
                  label: 'Active Players',
                  value: activePlayers,
                  icon: <div className="w-12 h-12 rounded-lg bg-blue-600 flex items-center justify-center"><Users className="w-6 h-6 text-white" /></div>
                },
                {
                  label: 'Active Tables',
                  value: activeTables,
                  icon: <div className="w-12 h-12 rounded-lg bg-yellow-600 flex items-center justify-center"><TableIcon className="w-6 h-6 text-white" /></div>
                },
                {
                  label: 'Total Transactions',
                  value: totalTransactions,
                  icon: <div className="w-12 h-12 rounded-lg bg-purple-600 flex items-center justify-center"><TrendingUp className="w-6 h-6 text-white" /></div>
                }
              ]}
              columns={4}
              className="mb-6"
            />

        {/* Revenue Trend Chart */}
        <Card style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', borderWidth: '2px', marginBottom: '24px' }}>
          <CardHeader>
            <CardTitle style={{ color: '#F8FAFC' }}>Revenue Trend (Last 7 Days)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center mb-4" style={{ backgroundColor: '#0B0F12', borderRadius: '8px' }}>
              <p style={{ color: '#94A3B8' }}>Chart placeholder - Revenue trend visualization</p>
            </div>
            <div className="grid grid-cols-7 gap-2">
              {revenueTrend.length > 0 ? revenueTrend.map((day: any, index: number) => (
                <div key={index} className="text-center">
                  <p className="text-sm mb-1" style={{ color: '#94A3B8' }}>{day.day}</p>
                  <p className="text-sm font-semibold" style={{ color: '#F8FAFC' }}>₹{day.amount.toFixed(2)}</p>
                </div>
              )) : (
                <div className="col-span-7 text-center py-4" style={{ color: '#94A3B8' }}>
                  No revenue data available for the selected period
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Cashier Daily Report */}
        {cashierReport && (
          <Card style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', borderWidth: '2px', marginBottom: '24px' }}>
            <CardHeader>
              <CardTitle className="flex items-center" style={{ color: '#F8FAFC' }}>
                <FileText className="w-5 h-5 mr-2" style={{ color: '#D4AA5A' }} />
                Cashier Daily Report - {cashierReport.date}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-sm" style={{ color: '#94A3B8' }}>Total Deposits</p>
                  <p className="text-lg font-semibold" style={{ color: '#F8FAFC' }}>
                    ₹{typeof cashierReport.totalDepositsCents === 'string' 
                      ? (parseFloat(cashierReport.totalDepositsCents) / 100).toFixed(2)
                      : (cashierReport.totalDepositsCents / 100).toFixed(2)}
                  </p>
                </div>
                <div>
                  <p className="text-sm" style={{ color: '#94A3B8' }}>Total Withdrawals</p>
                  <p className="text-lg font-semibold" style={{ color: '#F8FAFC' }}>
                    ₹{typeof cashierReport.totalWithdrawalsCents === 'string'
                      ? (parseFloat(cashierReport.totalWithdrawalsCents) / 100).toFixed(2)
                      : (cashierReport.totalWithdrawalsCents / 100).toFixed(2)}
                  </p>
                </div>
                <div>
                  <p className="text-sm" style={{ color: '#94A3B8' }}>Total Buy-ins</p>
                  <p className="text-lg font-semibold" style={{ color: '#F8FAFC' }}>
                    ₹{typeof cashierReport.totalBuyinsCents === 'string'
                      ? (parseFloat(cashierReport.totalBuyinsCents) / 100).toFixed(2)
                      : (cashierReport.totalBuyinsCents / 100).toFixed(2)}
                  </p>
                </div>
                <div>
                  <p className="text-sm" style={{ color: '#94A3B8' }}>Total Cash-outs</p>
                  <p className="text-lg font-semibold" style={{ color: '#F8FAFC' }}>
                    ₹{typeof cashierReport.totalCashoutsCents === 'string'
                      ? (parseFloat(cashierReport.totalCashoutsCents) / 100).toFixed(2)
                      : (cashierReport.totalCashoutsCents / 100).toFixed(2)}
                  </p>
                </div>
                {cashierReport.netRevenue && (
                  <div>
                    <p className="text-sm" style={{ color: '#94A3B8' }}>Net Revenue</p>
                    <p className="text-lg font-semibold" style={{ color: '#10B981' }}>
                      ₹{typeof cashierReport.netRevenue === 'string'
                        ? (parseFloat(cashierReport.netRevenue) / 100).toFixed(2)
                        : (cashierReport.netRevenue / 100).toFixed(2)}
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Tournament Report */}
        {tournamentReport && tournamentReport.totalTournaments > 0 && (
          <Card style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', borderWidth: '2px', marginBottom: '24px' }}>
            <CardHeader>
              <CardTitle className="flex items-center" style={{ color: '#F8FAFC' }}>
                <Trophy className="w-5 h-5 mr-2" style={{ color: '#D4AA5A' }} />
                Tournament Report ({tournamentReport.from} to {tournamentReport.to})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                <div>
                  <p className="text-sm" style={{ color: '#94A3B8' }}>Total Tournaments</p>
                  <p className="text-lg font-semibold" style={{ color: '#F8FAFC' }}>{tournamentReport.totalTournaments}</p>
                </div>
                <div>
                  <p className="text-sm" style={{ color: '#94A3B8' }}>Completed</p>
                  <p className="text-lg font-semibold" style={{ color: '#F8FAFC' }}>{tournamentReport.completedTournaments}</p>
                </div>
                <div>
                  <p className="text-sm" style={{ color: '#94A3B8' }}>Total Prize Pool</p>
                  <p className="text-lg font-semibold" style={{ color: '#F8FAFC' }}>
                    ₹{typeof tournamentReport.totalPrizePool === 'string'
                      ? (parseFloat(tournamentReport.totalPrizePool) / 100).toFixed(2)
                      : (tournamentReport.totalPrizePool / 100).toFixed(2)}
                  </p>
                </div>
                <div>
                  <p className="text-sm" style={{ color: '#94A3B8' }}>Total Rake</p>
                  <p className="text-lg font-semibold" style={{ color: '#F8FAFC' }}>
                    ₹{typeof tournamentReport.totalRake === 'string'
                      ? (parseFloat(tournamentReport.totalRake) / 100).toFixed(2)
                      : (tournamentReport.totalRake / 100).toFixed(2)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Statistics Sections */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Player Statistics */}
          <Card style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', borderWidth: '2px' }}>
            <CardHeader>
              <CardTitle style={{ color: '#F8FAFC' }}>Player Statistics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <p style={{ color: '#94A3B8' }}>Total Players:</p>
                  <p className="font-semibold" style={{ color: '#F8FAFC' }}>{playerStats.total}</p>
                </div>
                <div className="flex justify-between items-center">
                  <p style={{ color: '#94A3B8' }}>Active Players:</p>
                  <p className="font-semibold" style={{ color: '#F8FAFC' }}>{playerStats.active}</p>
                </div>
                <div className="flex justify-between items-center">
                  <p style={{ color: '#94A3B8' }}>Activity Rate:</p>
                  <p className="font-semibold" style={{ color: '#F8FAFC' }}>{playerStats.activityRate}%</p>
                </div>
                {playerReport?.newPlayers !== undefined && (
                  <div className="flex justify-between items-center">
                    <p style={{ color: '#94A3B8' }}>New Players:</p>
                    <p className="font-semibold" style={{ color: '#F8FAFC' }}>{playerReport.newPlayers}</p>
                  </div>
                )}
                {playerReport?.totalGameRequests !== undefined && (
                  <div className="flex justify-between items-center">
                    <p style={{ color: '#94A3B8' }}>Total Game Requests:</p>
                    <p className="font-semibold" style={{ color: '#F8FAFC' }}>{playerReport.totalGameRequests}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Table Utilization */}
          <Card style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', borderWidth: '2px' }}>
            <CardHeader>
              <CardTitle style={{ color: '#F8FAFC' }}>Table Utilization</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <p style={{ color: '#94A3B8' }}>Total Tables:</p>
                  <p className="font-semibold" style={{ color: '#F8FAFC' }}>{tableStats.total}</p>
                </div>
                <div className="flex justify-between items-center">
                  <p style={{ color: '#94A3B8' }}>Active Tables:</p>
                  <p className="font-semibold" style={{ color: '#F8FAFC' }}>{tableStats.active}</p>
                </div>
                <div className="flex justify-between items-center">
                  <p style={{ color: '#94A3B8' }}>Utilization Rate:</p>
                  <p className="font-semibold" style={{ color: '#F8FAFC' }}>{tableStats.utilizationRate}%</p>
                </div>
                {tableReport?.tableBreakdown && tableReport.tableBreakdown.length > 0 && (
                  <div className="mt-4 pt-4 border-t" style={{ borderColor: '#2A2A2A' }}>
                    <p className="text-sm mb-2" style={{ color: '#94A3B8' }}>Total Rake:</p>
                    <p className="text-lg font-semibold" style={{ color: '#F8FAFC' }}>
                      ₹{tableReport.tableBreakdown.reduce((sum: number, table: any) => {
                        const rake = typeof table.totalRake === 'string' ? parseFloat(table.totalRake) : table.totalRake
                        return sum + (rake / 100)
                      }, 0).toFixed(2)}
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
          </>
        )}

        {/* Custom Report Dialog */}
        <Dialog open={showCustomReportDialog} onOpenChange={setShowCustomReportDialog}>
          <DialogContent className="max-w-md" style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A' }}>
            <DialogHeader>
              <DialogTitle style={{ color: '#D4AA5A' }}>Generate Custom Report</DialogTitle>
              <DialogDescription style={{ color: '#94A3B8' }}>
                Select a report type and date range
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <Label htmlFor="report-type" style={{ color: '#F8FAFC' }}>Report Type</Label>
                <Select value={customReportType} onValueChange={setCustomReportType}>
                  <SelectTrigger style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A' }}>
                    <SelectItem value="revenue" style={{ color: '#F8FAFC' }}>Revenue Report</SelectItem>
                    <SelectItem value="players" style={{ color: '#F8FAFC' }}>Player Activity Report</SelectItem>
                    <SelectItem value="tables" style={{ color: '#F8FAFC' }}>Table Performance Report</SelectItem>
                    <SelectItem value="tournaments" style={{ color: '#F8FAFC' }}>Tournament Report</SelectItem>
                    <SelectItem value="expenses" style={{ color: '#F8FAFC' }}>Expenses Report</SelectItem>
                    <SelectItem value="cashier" style={{ color: '#F8FAFC' }}>Cashier Daily Report</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setShowCustomReportDialog(false)}
                style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleGenerateCustomReport}
                style={{ background: 'linear-gradient(135deg, #B8944A 0%, #A8853F 100%)', color: '#0B0F12' }}
              >
                Generate Report
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  )
}

export default function ReportsPage() {
  return (
    <ToastProvider>
      <ReportsPageContent />
    </ToastProvider>
  )
}
