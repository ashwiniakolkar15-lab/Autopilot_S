using Autopilot.BusinessLayer;
using Autopilot.Model;
using Newtonsoft.Json;
using OfficeOpenXml.Drawing.Chart;
using OfficeOpenXml;
using System;
using System.Data;
using System.Web;
using System.Web.Services;

namespace Autopilot.Pages.Timesheet
{
    public partial class R_frmTimesheetSummary : System.Web.UI.Page
    {
        protected void Page_Load(object sender, EventArgs e)
        {
            if (Session["UserId"] == null)
            {
                Response.Redirect("../../Default.aspx");

            }
            if (Request.QueryString["exportExcelChart"] == "1")
            {
                ExportExcelChart();
                Response.End();
                return;
            }
        }

        public string LoggedInUserId
        {
            get
            {
                return Session["UserId"] != null ? Session["UserId"].ToString() : "";
            }
        }

        [WebMethod(EnableSession = true)]
        public static string SO_FetchFinYear()
        {
            try
            {
                if (HttpContext.Current.Session["UserId"] == null)
                    throw new Exception("Session has been expired! Please do login again.");

                DataTable dt = SO_Reports.SO_FetchFinYear();
                string JSONString = string.Empty;
                JSONString = JsonConvert.SerializeObject(dt);
                return JSONString;
            }
            catch (Exception ex)
            {
                EX_ExceptionLog.ExceptionLogInsert(Convert.ToInt32(HttpContext.Current.Session["UserId"]), "R_frmSalesOrder_R0.SO_FetchFinYear", -1, "", ex);
                throw ex;
            }
        }


  
        private void ExportExcelChart()
        {
            try
            {
                ExcelPackage.LicenseContext = LicenseContext.NonCommercial;

                string year = Request.QueryString["year"];
                string period = Request.QueryString["period"];
                string isNT = Request.QueryString["isNT"];
                string view = Request.QueryString["view"];
                string periodType = Request.QueryString["periodType"];
                string weekStartDate = Request.QueryString["weekStartDate"];
                string weekEndDate = Request.QueryString["weekEndDate"];
                string weekNo = Request.QueryString["weekNo"];

                DataTable dt = FetchLiveData(year, period, isNT, view, periodType,weekStartDate, weekEndDate, weekNo);

                if (dt.Rows.Count == 0)
                {
                    Response.Write("<script>alert('No data found for chart export!');</script>");
                    return;
                }

                using (var pkg = new ExcelPackage())
                {
                    // 📄 DATA SHEET
                    var wsData = pkg.Workbook.Worksheets.Add("Data");
                    wsData.Cells["A1"].LoadFromDataTable(dt, true);
                    wsData.Cells.AutoFitColumns();

                    // 📈 CHART SHEET
                    var wsChart = pkg.Workbook.Worksheets.Add("Chart");

                    var chart = wsChart.Drawings.AddChart("DeptChart", eChartType.ColumnClustered);
                    chart.Title.Text = "Department-wise Submissions Chart";
                    chart.SetPosition(1, 0, 1, 0);
                    chart.SetSize(1000, 500);

                    // ⭐ FIX: Use direct cell references to avoid invisible chart issue
                    var series1 = chart.Series.Add(
                        wsData.Cells[$"B2:B{dt.Rows.Count + 1}"],
                        wsData.Cells[$"A2:A{dt.Rows.Count + 1}"]
                    );
                    series1.Header = "Expected Submissions";

                    var series2 = chart.Series.Add(
                        wsData.Cells[$"C2:C{dt.Rows.Count + 1}"],
                        wsData.Cells[$"A2:A{dt.Rows.Count + 1}"]
                    );
                    series2.Header = "Actual Submissions";

                    chart.Legend.Position = eLegendPosition.Right;
                    chart.YAxis.Title.Text = view == "2" ? "Percentage (%)" : "Count";

                    string fileName = $"DeptChart_FY{year}_P{period}.xlsx";

                    Response.Clear();
                    Response.ContentType = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
                    Response.AddHeader("content-disposition", $"attachment; filename={fileName}");
                    Response.BinaryWrite(pkg.GetAsByteArray());
                    Response.Flush();
                    Response.SuppressContent = true;
                    HttpContext.Current.ApplicationInstance.CompleteRequest();

                }
            }
            catch (Exception ex)
            {
                Response.Write("<script>alert('Export failed: " + ex.Message + "');</script>");
            }
        }


        private DataTable FetchLiveData(string year, string period, string isNT, string view,string periodType, string weekStartDate,string weekEndDate,string weekNo)
        {
            DataTable dt = new DataTable();
            dt.Columns.Add("Department");
            dt.Columns.Add("Expected", typeof(decimal));
            dt.Columns.Add("Actual", typeof(decimal));

            var reqModel = new TSDashboardModel
            {
                Type = 2,
                Period = period,
                Year = Convert.ToInt16(year),
                Optional = Convert.ToInt16(view),
                IsNSTREAM = isNT,
                PeriodType = periodType ,
                StartDate= weekStartDate,
                EndDate= weekEndDate,
               // WeekNumber = Convert.ToInt16(weekNo)
            };

            var svc = new Service.TimesheetService();
            var serviceResult = svc.FetchTSSubmissionReport(reqModel);

            string resultJson = serviceResult.ReturnObject != null
                                ? serviceResult.ReturnObject.ToString()
                                : string.Empty;

            var list = JsonConvert.DeserializeObject<dynamic>(resultJson);

            foreach (var r in list)
            {
                decimal exp = (decimal)(r.ExpectedSubmission ?? 0);
                decimal act = (decimal)(r.ActualSubmission ?? 0);

                if (exp == 0 && act == 0)
                    continue;

                dt.Rows.Add((string)r.department, exp, act);
            }

            return dt;
        }



    }
}