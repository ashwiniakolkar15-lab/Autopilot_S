<%@ Page Title="" Language="C#" MasterPageFile="~/BaseV4.Master" AutoEventWireup="true" CodeBehind="R_frmTimesheetSummary.aspx.cs" Inherits="Autopilot.Pages.Timesheet.R_frmTimesheetSummary" %>




<%@ MasterType VirtualPath="~/BaseV4.Master" %>

<asp:Content ID="Content1" ContentPlaceHolderID="head" runat="server">
    
<link href="../../global/vendor/select2/select2.min.css" rel="stylesheet" />
      <link href="global/vendor/bootstrap-datepicker/bootstrap-datepicker.css" rel="stylesheet" />
 <style>

.row-equal {
    display: flex;
    justify-content: center;  /* center align all boxes */
    gap: 15px;                /* small gap between boxes */
}

.stat-box {
    width: 140px;             /* smaller width */
    height: 100px;            /* smaller height */
    border: 1px solid #ccc;
    padding: 10px;            /* reduced inner padding */
    border-radius: 8px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    box-sizing: border-box;
    background: #fff;
    font-size: 14px;  
    flex-wrap: nowrap;/* smaller text if needed */
}

/* Page-level fix: Allow Highcharts menu to show fully */

/*#container,
.highcharts-container,
.highcharts-root,
.highcharts-contextmenu {
    overflow: visible !important;
    z-index: 9999 !important;
}

#container {
    padding-bottom: 200px !important;
}
*/

/* Chart must stay behind UI */
.highcharts-container,
.highcharts-root {
    z-index: 1 !important;
    overflow: hidden !important;
}

/* Dropdown must stay above chart */
.select2-container,
.dropdown-menu {
    z-index: 1055 !important;
}

/* Allow dropdown to expand */
#container {
    overflow: visible;
}
#divCustomDateRange {
   
    margin-bottom: revert-layer;
}



#drilldownContainer {
    min-height: 400px;
    max-height: 2000px; /* Prevent extremely tall charts */
    width: 100%;
    margin-top: 20px;
}

/* Smooth transition when height changes */
#drilldownContainer {
    transition: height 0.3s ease;
}

    </style>

</asp:Content>
<asp:Content ID="Content2" ContentPlaceHolderID="ContentPlaceHolder1" runat="server">
    
     <div class="page">
  <div class="page-header" style="padding: 15px 0px 15px 5px">
      <h1 class="page-title"><i class="fa fa-bar-chart" aria-hidden="true"></i>&nbsp;Billboard submission statistics </h1>
      <div class="page-header-actions" style="margin-right: 0px;">
         <%-- <button  id="btnExport" type="button" class="btn btn-sm btn-icon btn-primary btn-round waves-effect waves-classic" data-toggle="tooltip" data-original-title="Export Data In Excel">
              <i class="icon fa-file-excel-o" aria-hidden="true"></i>
          </button>--%>
      </div>
  </div>

<div id="divPage" class="page-content">
<div id="divFilter" class="col-xl-12 card-block" style="background-color: white; margin-top: 5px;">
  <div class="ribbon ribbon-clip" style="width: 200px;">
    <span class="ribbon-inner">Filter</span>
  </div>
     <div class="row">
    <div class="col-md-1" style="margin-left: -5%;"></div>
         
    <div class="col-md-1" style="margin-left: -5%;"></div>
  <div class="d-flex align-items-end flex-wrap" style="gap: 24px; padding: 1px 0;margin-top: -11px;">
  <!-- Category/Cost Center Toggle -->
<!-- Time spent analysis by: (Horizontal alignment) -->
<!-- Time spent analysis by: (Label on top, still inline block) -->

    



  <!-- Year Dropdown -->
  <div style="display: flex; flex-direction: column; min-width: 140px;">
    <label class="form-control-label mb-1"><strong>FY:</strong></label>
    <select class="js-example-basic-single form-control" id="ddlYear" style="width: 120px;" onchange="SetMonthDLL(this.value)"></select>
  </div>
  <!-- Period Dropdown -->
  <div style="display: flex; flex-direction: column; min-width: 140px;">
    <label class="form-control-label mb-1"><strong>Period:</strong></label>
    <select class="js-example-basic-single form-control" id="ddlPeriod" style="width: 120px;">
      <option>Select</option>
            <option value="ALL">All</option>
            <option value="HALFYEAR">Half Year</option>
            <option value="QUARTER">Quarterly</option>
            <option value="MONTH">Monthly</option>
            <option value="WEEK">Weekly</option>
        <option value="CUSTOM">Custom</option>
        
    </select>
  </div>

      <div id="divCustomDateRange"
     class="form-group form-material"
     data-plugin="formMaterial"
    style="display: none; min-width: 140px;">

    <label class="form-control-label">
        <strong>Date Range</strong>
    </label>

    <div class="input-daterange"
         data-plugin="datepicker"
         data-autoclose="true"
         data-date-format="dd/mm/yyyy" >

        <div class="input-group">
            <span class="input-group-addon">
                <i class="icon wb-calendar"></i>
            </span>
            <input type="text" id="txtStartDate" class="form-control" placeholder="Start Date">
        </div>

        <div class="input-group">
            <span class="input-group-addon">to</span>
            <input type="text" id="txtEndDate" class="form-control" placeholder="End Date">
        </div>

    </div>
</div>

      

       <div id="divHalfYear" style="display: none; flex-direction: column; min-width: 140px;">
        <label class="form-control-label mb-1"><strong>Half Year:</strong></label>
        <select class="js-example-basic-single form-control" id="ddlHalfYear" style="width: 170px;">
            <option value="">Select Half</option>
            <option value="FH">First Half</option>
            <option value="SH">Second Half</option>
        </select>
    </div>

    <!-- Quarter Sub-Dropdown (Hidden by default) -->
    <div id="divQuarter" style="display: none; flex-direction: column; min-width: 140px;">
        <label class="form-control-label mb-1"><strong>Quarter:</strong></label>
        <select class="js-example-basic-single form-control" id="ddlQuarter" style="width: 190px;">
            <option value="">Select Quarter</option>
            <option value="F">First Quarter</option>
            <option value="S">Second Quarter</option>
            <option value="T">Third Quarter</option>
            <option value="FR">Fourth Quarter</option>
        </select>
    </div>

    <!-- Month Sub-Dropdown (Hidden by default) -->
    <div id="divMonth" style="display: none; flex-direction: column; min-width: 140px;">
        <label class="form-control-label mb-1"><strong>Month:</strong></label>
        <select class="js-example-basic-single form-control" id="ddlMonth" style="width: 150px;">
            <option value="">Select Month</option>
            <option value="1">January</option>
            <option value="2">February</option>
            <option value="3">March</option>
            <option value="4">April</option>
            <option value="5">May</option>
            <option value="6">June</option>
            <option value="7">July</option>
            <option value="8">August</option>
            <option value="9">September</option>
            <option value="10">October</option>
            <option value="11">November</option>
            <option value="12">December</option>
        </select>
    </div>

    <!-- Week Sub-Dropdown (Hidden by default) -->
    <div id="divWeek" style="display: none; flex-direction: column; min-width: 140px;">
        <label class="form-control-label mb-1"><strong>Week:</strong></label>
        <select class="js-example-basic-single form-control" id="ddlWeek" style="width: 200px;">
            <option value="">Select Week</option>
            <!-- Weeks will be populated dynamically based on selected month/year -->
        </select>
    </div>

    <!-- Hidden field to store final period value -->
    <input type="hidden" id="hdnFinalPeriod" />


     

  <!-- For (Assign To) -->
  


                <div style="display: flex; flex-direction: column; min-width: 140px;">
  <label class="form-control-label mb-1"><strong>Is NSTREAM:</strong></label>
  <div class="btn-group" data-toggle="buttons" role="group">
    <label class="btn btn-outline btn-primary active">
      <input name="IsNSTREAM" value="1" type="radio" checked /> Yes
    </label>
    <label class="btn btn-outline btn-primary">
      <input name="IsNSTREAM" value="0" type="radio" /> No
    </label>
  </div>
</div>

          <div style="display: flex; flex-direction: column; min-width: 140px;">
  <label class="form-control-label mb-1"><strong>Display:</strong></label>
  <div class="btn-group" data-toggle="buttons" role="group">
    <label class="btn btn-outline btn-primary active">
      <input name="Rpt" value="1" type="radio" checked /> Count
    </label>
    <label class="btn btn-outline btn-primary">
      <input name="Rpt" value="2" type="radio" /> %
    </label>
  </div>
</div>

  <!-- Refresh Button -->
  <div style="display: flex; flex-direction: column; min-width: 60px;">
    <label class="form-control-label mb-1" style="opacity:0;">Refresh</label>
    <button type="button" id="btnRefresh" class="btn btn-primary waves-effect waves-classic" title="Refresh Data" onclick="applyFilters()">
      <i class="icon fa-refresh" aria-hidden="true"></i>
    </button>
  </div>
</div>

    <div class="row">
        
                    


        </div>



</div>

</div>


                <div class="col-xl-12 card-block" style="background-color: white; margin-top: 5px;">
                    <div class="ribbon ribbon-clip" style="width: 200px; z-index: 1">
                        <span class="ribbon-inner">Report</span>
                    </div>
                    
 <div class="form-group form-material" id="DivDash" style="margin-top: 10px;">
<div class="col-xl-12">

    <!-- Summary Cards -->
<div class="row text-center row-equal" style="margin-top: 20px;">
    <div class="col-sm-3 stat-box" style="margin-left: -5%;max-width: 20%"><h3 id="overall">--%</h3><p>Overall Submission %</p></div>
    <div class="col-sm-3 stat-box"style="max-width: 20%"><h3 id="totalEmployees">--</h3><p>Total Employees</p></div>
    <div class="col-sm-3 stat-box"style="max-width: 20%"><h3 id="totalExpected">--</h3><p>Total Expected Submissions</p></div>
    <div class="col-sm-3 stat-box"style="max-width: 20%"><h3 id="actualSubmissions">--</h3><p>Actual Submissions</p></div>
</div>

<!-- Bar Chart -->
<%--<canvas id="deptChart" width="600" height="300" style="margin-top: 30px;"></canvas>--%>

    <div id="container" style="margin-top: 10px; "></div>
   
<br>
<br>




<div class="row">
<div class="col-sm-1"></div>
<div class="col-sm-5">

</div>
</div>

</div>
</div>

                    <div id="divDrilldown" style="margin-top:20px; display:none;">
  <%--  <h4 id="drilldownTitle">Department Drilldown</h4>--%>
    <div id="drilldownContainer" style="height:400px;"></div>
    <button id="btnBack" type="button" class="btn btn-secondary" style="margin-top:10px;">Back</button>

</div>

            <div id="divMsg" style="text-align:center;display:none">
<img style="height:180px;margin-top:10px" src="../../assets/ExtImages/smiley_PNG158.png">
<div style="text-align:center;padding-top:30px;"><h3 style="color:black">No records found!</h3></div>
</div>


                </div>
            

</div>
</div>



</asp:Content>

<asp:Content ID="Content3" ContentPlaceHolderID="ContentPlaceHolder2" runat="server">
    <script src="../../assets/HighCharts/code/highcharts.js" type="text/javascript"></script>
<script src="../../assets/HighCharts/code/modules/exporting.js" type="text/javascript"></script>
<script src="../../assets/HighCharts/code/modules/export-data.js" type="text/javascript"></script>
<script src="../../assets/HighCharts/code/highcharts-3d.js" type="text/javascript"></script>
    
     <script src="../../global/vendor/select2/select2.min.js" type="text/javascript"></script>
    
<%--      <script src="JS/R_frmTimesheetSummary.js?v=<%=Master.appModel.JCVersion%>"></script>--%>


        <script src="../../global/vendor/bootstrap-datepicker/bootstrap-datepicker.js"></script>
    
    <script src="https://cdn.jsdelivr.net/npm/exceljs/dist/exceljs.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/file-saver/dist/FileSaver.min.js"></script>


        <script src="JS/R_frmTimesheetSummary.js?v=<%=DateTime.Now.ToString("yyyyMMddHHmmss")%>"></script>
</asp:Content>

