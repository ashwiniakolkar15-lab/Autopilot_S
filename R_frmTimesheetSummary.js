$(document).ready(function () {
    $('.js-example-basic-single').select2({
        includeSelectAllOption: true
    });

    if (lastData.length > 0) {
        showDepartmentWiseHighcharts(lastData);
    }
    $('.input-daterange').datepicker({
        autoclose: true,
        format: 'dd/mm/yyyy',
        todayHighlight: true
    });

    // Initialize period change handler
    initializePeriodHandlers();
});




// ============================================
// PERIOD HANDLING LOGIC
// ============================================

function initializePeriodHandlers() {
    // Main Period dropdown change
    $('#ddlPeriod').on('change', function () {
        handlePeriodChange($(this).val());
    });

    // Sub-dropdown changes
    $('#ddlHalfYear').on('change', function () {
        if ($(this).val()) {
            updateFinalPeriod($(this).val());
        }
    });

    $('#ddlQuarter').on('change', function () {
        if ($(this).val()) {
            updateFinalPeriod($(this).val());
        }
    });

    $('#ddlMonth').on('change', function () {
        if ($(this).val()) {
            updateFinalPeriod($(this).val());
        }
    });

    $('#ddlWeek').on('change', function () {
        if ($(this).val()) {
            updateFinalPeriod($(this).val());
        }
    });

    
}

function handlePeriodChange(periodValue) {
    // Hide all sub-dropdowns first
    $('#divHalfYear').hide();
    $('#divQuarter').hide();
    $('#divMonth').hide();
    $('#divWeek').hide();
    $('#divCustomDateRange').hide();


    // Reset all sub-dropdowns
    $('#ddlHalfYear').val('');
    $('#ddlQuarter').val('');
    $('#ddlMonth').val('');
    $('#ddlWeek').val('');
    $('#hdnFinalPeriod').val('');

    // Show appropriate sub-dropdown based on selection
    switch (periodValue) {
        case 'ALL':
            // Period code: A = '1,2,3,4,5,6,7,8,9,10,11,12'
            updateFinalPeriod('A');
            break;

        case 'HALFYEAR':
            $('#divHalfYear').show();
            break;

        case 'QUARTER':
            $('#divQuarter').show();
            break;

        case 'MONTH':
            $('#divMonth').show();
            break;

        case 'WEEK':
            $('#divWeek').show();
            populateWeeks(); // Populate weeks based on selected year
            break;
        case 'CUSTOM':
            $('#divCustomDateRange').show();
            break;
        default:
            updateFinalPeriod('');
            break;
    }
}

function updateFinalPeriod(periodCode) {
    // Store the period code in hidden field
    $('#hdnFinalPeriod').val(periodCode);

    // Log for debugging
    console.log('Final Period Code:', periodCode);
    console.log('Months:', getPeriodMonths(periodCode));
}

// Map period codes to month numbers
function getPeriodMonths(periodCode) {
    const periodMapping = {
        'A': '1,2,3,4,5,6,7,8,9,10,11,12',  // All Year
        'FH': '4,5,6,7,8,9',                 // First Half (Apr-Sep)
        'SH': '10,11,12,1,2,3',              // Second Half (Oct-Mar)
        'F': '4,5,6',                        // First Quarter (Apr-Jun)
        'S': '7,8,9',                        // Second Quarter (Jul-Sep)
        'T': '10,11,12',                     // Third Quarter (Oct-Dec)
        'FR': '1,2,3',                       // Fourth Quarter (Jan-Mar)
    };

    // For individual months (1-12)
    if (/^\d+$/.test(periodCode)) {
        return periodCode;
    }

    return periodMapping[periodCode] || '';
}

// Get period display name for reports
function getPeriodDisplayName() {
    const mainPeriod = $('#ddlPeriod').val();
    let displayName = '';

    switch (mainPeriod) {
        case 'ALL':
            displayName = 'All Year';
            break;
        case 'HALFYEAR':
            const halfYear = $('#ddlHalfYear option:selected').text();
            displayName = halfYear || 'Half Year';
            break;
        case 'QUARTER':
            const quarter = $('#ddlQuarter option:selected').text();
            displayName = quarter || 'Quarter';
            break;
        case 'MONTH':
            const month = $('#ddlMonth option:selected').text();
            displayName = month || 'Month';
            break;
        case 'WEEK':
            const week = $('#ddlWeek option:selected').text();
            displayName = week || 'Week';
            break;
       
        default:
            displayName = 'Select Period';
    }

    return displayName;
}


function shortWeekDisplay(fullDisplayText) {
    // fullDisplayText example: "06-02-2026 to 12-02-2026"
    const parts = fullDisplayText.split(' to ');
    if (parts.length !== 2) return fullDisplayText;

    const startParts = parts[0].split('-'); // DD-MM-YYYY
    const endParts = parts[1].split('-');

    if (startParts.length < 2 || endParts.length < 2) return fullDisplayText;

    return `${startParts[0]}/${startParts[1]} to ${endParts[0]}/${endParts[1]}`;
}

function populateWeeks() {
    const yearId = $('#ddlYear').val();
    $('#ddlWeek').empty();
    $('#ddlWeek').append('<option value="">Select Week</option>');
    if (!yearId) {
        return;
    }
    const yearText = $('#ddlYear option:selected').text();
    const now = new Date();
    const currentCalendarYear = now.getFullYear(); 
    console.log('Populating weeks for calendar year:', currentCalendarYear, 'FY text:', yearText);

    const totalWeeks = 52;

    for (let i = 1; i <= totalWeeks; i++) {
        const weekRange = getWeekDateRange(i, currentCalendarYear); 
        if (weekRange) {
            const shortText = shortWeekDisplay(weekRange.displayText);
            const displayText = `Week ${i} (${shortText})`;
            $('#ddlWeek').append(`<option value="${i}">${displayText}</option>`);

        }
    }
    const currentMonth = now.getMonth() + 1;
    let currentFYString = '';
    if (currentMonth >= 4) {
        currentFYString = currentCalendarYear + '-' + (currentCalendarYear + 1).toString().slice(-2);
    } else {
        currentFYString = (currentCalendarYear - 1) + '-' + currentCalendarYear.toString().slice(-2);
    }
    if (yearText === currentFYString) {
        const currentWeekNumber = getCurrentWeekNumberForCalendar(currentCalendarYear);
        console.log('Auto-selecting week:', currentWeekNumber, 'for calendar year:', currentCalendarYear);

        setTimeout(function () {
            $('#ddlWeek').val(currentWeekNumber).trigger('change');
        }, 100);
    }
}

function getCurrentWeekNumberForCalendar(year) {
    const now = new Date();

    // Subtract 1 day to get "previous business week" logic
    // If today is Friday (start of new week), we want the week that just ended (last Thursday)
    const referenceDate = new Date(now);
    referenceDate.setDate(now.getDate() - 1); // Go back 1 day

    const calcYear = year;

    // Jan 1 of the calendar year
    const jan1 = new Date(calcYear, 0, 1);
    const jan1Day = jan1.getDay(); // 0=Sun, 1=Mon, ..., 5=Fri, 6=Sat

    // Calculate days to go BACK to find the Friday on or BEFORE Jan 1
    let daysToFirstFriday;
    if (jan1Day === 5) { // Jan 1 is Friday
        daysToFirstFriday = 0;
    } else if (jan1Day === 6) { // Jan 1 is Saturday
        daysToFirstFriday = 1;
    } else if (jan1Day === 0) { // Jan 1 is Sunday
        daysToFirstFriday = 2;
    } else if (jan1Day === 1) { // Jan 1 is Monday
        daysToFirstFriday = 3;
    } else if (jan1Day === 2) { // Jan 1 is Tuesday
        daysToFirstFriday = 4;
    } else if (jan1Day === 3) { // Jan 1 is Wednesday
        daysToFirstFriday = 5;
    } else { // Jan 1 is Thursday (4)
        daysToFirstFriday = 6;
    }

    // First Friday on or BEFORE Jan 1
    const firstFriday = new Date(calcYear, 0, 1);
    firstFriday.setDate(1 - daysToFirstFriday);

    console.log('=== Week Calculation Debug ===');
    console.log('Calc Year:', calcYear);
    console.log('Today:', now.toDateString());
    console.log('Reference Date (today - 1):', referenceDate.toDateString());
    console.log('Jan 1:', jan1.toDateString(), 'Day of week:', jan1Day);
    console.log('Days to first Friday:', daysToFirstFriday);
    console.log('First Friday:', firstFriday.toDateString());

    // Calculate the difference in days from first Friday to REFERENCE DATE
    const diffMs = referenceDate - firstFriday;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    // Calculate week number (1-based)
    const weekNumber = Math.floor(diffDays / 7) + 1;

    console.log('Days from first Friday:', diffDays);
    console.log('Calculated week number:', weekNumber);

    // Verify by showing the calculated week range
    const weekRange = getWeekDateRange(weekNumber, calcYear);
    if (weekRange) {
        console.log('Selected week range:', weekRange.displayText);
    }
    console.log('===========================');

    // Ensure it's within valid range
    return Math.max(1, Math.min(weekNumber, 52));
}

function selectCurrentMonthInPeriod() {
    // Force Weekly
    $('#ddlPeriod').val('WEEK').trigger('change');

    // Wait until week dropdown is populated
    const waitForWeeks = setInterval(function () {
        if ($('#ddlWeek option').length > 1) {
            clearInterval(waitForWeeks);

            // Use current calendar year for week calculation
            const now = new Date();
            const currentCalendarYear = now.getFullYear();

            console.log('Current Calendar Year for calculation:', currentCalendarYear);

            // Get current week number for current calendar year
            const currentWeekNumber = getCurrentWeekNumberForCalendar(currentCalendarYear);

            console.log('Auto-selecting week:', currentWeekNumber);

            // Set the week dropdown value
            $('#ddlWeek').val(currentWeekNumber).trigger('change');

            // Apply filters after week is set
            setTimeout(function () {
                applyFilters();
            }, 200);
        }
    }, 100);
}


function getWeeksInMonth(year, month) {
    const weeks = [];
    const firstDay = new Date(year, month - 1, 1);
    const lastDay = new Date(year, month, 0);

    let weekNum = 1;
    let currentDate = new Date(firstDay);

    while (currentDate <= lastDay) {
        const weekStart = new Date(currentDate);
        const weekEnd = new Date(currentDate);
        weekEnd.setDate(weekEnd.getDate() + 6);

        if (weekEnd > lastDay) {
            weekEnd.setTime(lastDay.getTime());
        }

        weeks.push({
            value: `${year}-${month}-W${weekNum}`,
            weekNum: weekNum,
            dateRange: `${formatDate(weekStart)} - ${formatDate(weekEnd)}`
        });

        currentDate.setDate(currentDate.getDate() + 7);
        weekNum++;
    }

    return weeks;
}

function getWeeksInYear(year) {
    const lastDay = new Date(year, 11, 31);
    const weekNum = Math.ceil(lastDay.getDate() / 7);
    return weekNum > 52 ? 53 : 52;
}

function formatDate(date) {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${date.getDate()} ${months[date.getMonth()]}`;
}

// Calculate current week number of the year
function getCurrentWeekNumber() {
    const now = new Date();
    const startOfYear = new Date(now.getFullYear(), 0, 1);
    const pastDaysOfYear = (now - startOfYear) / 86400000;
    return Math.ceil((pastDaysOfYear + startOfYear.getDay() + 1) / 7);
}

// Get week number within financial year (starting from April)
function getFinancialYearWeekNumber() {
    const now = new Date();
    const currentMonth = now.getMonth() + 1; // 1-12
    const currentYear = now.getFullYear();

    // Financial year starts in April (month 4)
    let fyStartYear = currentMonth >= 4 ? currentYear : currentYear - 1;
    const fyStartDate = new Date(fyStartYear, 3, 1); // April 1st

    const pastDays = Math.floor((now - fyStartDate) / 86400000);
    const weekNumber = Math.ceil((pastDays + fyStartDate.getDay() + 1) / 7);

    return weekNumber;
}

function SetMonthDLL(value) {
    var conceptName = $('#selMonth option');
    for (j = 0; j < conceptName.length; j++)
        if (value.length < 4) {
            if (j <= 6)
                conceptName[j].style.display = "block";
            else
                conceptName[j].style.display = "none";
        } else {
            if (j > 6)
                conceptName[j].style.display = "block";
            else
                conceptName[j].style.display = "none";
        }
}

function SO_FetchFinYear() {
    $.ajax({
        type: "POST",
        url: "R_frmTimesheetSummary.aspx/SO_FetchFinYear",
        data: "{}",
        contentType: "application/json; charset=utf-8",
        dataType: "json",
        async: false,
        success: function (r) {
            var data = JSON.parse(r.d);
            $('#ddlYear').empty();
            $.each(data, function (i, item) {
                $('#ddlYear').append(
                    `<option value="${item.Id}">${item.YearString}</option>`
                );
            });
            var now = new Date();
            var year = now.getFullYear();
            var month = now.getMonth() + 1;

            var currentFY = (month >= 4)
                ? year + '-' + (year + 1).toString().slice(-2)
                : (year - 1) + '-' + year.toString().slice(-2);

            $('#ddlYear option').each(function () {
                if ($(this).text() === currentFY) {
                    $('#ddlYear').val($(this).val()).trigger('change');
                    return false;
                }
            });
            $('#ddlYear').select2({
                minimumResultsForSearch: Infinity
            });
        },
        error: function (r) {
            alert(r.responseText);
        }
    });
}

function FillYears() {
    var yr = 2013;
    var curryear = new Date().getFullYear();
    var sel = document.getElementById('ddlYear');
    for (var i = yr; i < curryear; i++) {
        var tyr = parseInt(i) + 1;
        var opt = document.createElement('option');
        opt.innerHTML = tyr;
        opt.value = tyr;
        sel.appendChild(opt);
    }
}

window.onload = function () {
    SO_FetchFinYear();
    selectCurrentMonthInPeriod();
}
function getDateDiffInDays(startDateStr, endDateStr) {
    const s = startDateStr.split('/');
    const e = endDateStr.split('/');
    if (s.length !== 3 || e.length !== 3) return null;
    const startDate = new Date(s[2], s[1] - 1, s[0]);
    const endDate = new Date(e[2], e[1] - 1, e[0]);
    const diffMs = endDate - startDate;
    return Math.floor(diffMs / (1000 * 60 * 60 * 24));
}

function applyFilters() {
    const periodType = $('#ddlPeriod').val();
    if (periodType === 'CUSTOM') {
        const startDate = $('#txtStartDate').val();
        const endDate = $('#txtEndDate').val();
        if (!startDate || !endDate) {
            toastr.warning('Please select start and end date');
            return;
        }
        const diffDays = getDateDiffInDays(startDate, endDate);
        if (diffDays > 365) {
            toastr.warning('Custom date range cannot exceed 365 days');
            return;
        }
    }
    $('#divDrilldown').hide();
    TSDashboardCount();
    TSDashboardBar();
}

function convertDDMMYYYYToISO(dateStr) {
    if (!dateStr) return null;

    const parts = dateStr.split('/');
    if (parts.length !== 3) return null;

    const day = parts[0].padStart(2, '0');
    const month = parts[1].padStart(2, '0');
    const year = parts[2];

    return `${year}-${month}-${day}`; // yyyy-MM-dd
}
var TSDashboardCount = function (callback) {
    debugger;
    const year = $('#ddlYear').val();
    const period = $('#hdnFinalPeriod').val() || $('#ddlPeriod').val();
    const IsNSTREAM = $('input[name="IsNSTREAM"]:checked').val();
    const periodType = $('#ddlPeriod').val();
    const calendarYear = new Date().getFullYear();
    // Prepare date range for week period
    let dateRange = null;
    if (periodType === 'WEEK') {
        const weekNumber = $('#ddlWeek').val();
        if (weekNumber) {
            dateRange = getWeekDateRange(weekNumber, calendarYear);
        }
    }
    else if (periodType === 'CUSTOM') {
        dateRange = {
            startDate: convertDDMMYYYYToISO($('#txtStartDate').val()),
            endDate: convertDDMMYYYYToISO($('#txtEndDate').val())
        };
    }
    var ReqModel = JSON.stringify({
        'ReqModel': {
            Type: 1,
            Period: period,
            Year: year,
            IsNSTREAM: IsNSTREAM,
            PeriodType: periodType || 'ALL', // Week, Month, Quarter, HalfYear, ALL
            StartDate: dateRange ? dateRange.startDate : null,
            EndDate: dateRange ? dateRange.endDate : null,
            WeekNumber: periodType === 'WEEK' ? $('#ddlWeek').val() : null
        }
    });

    req("Service/TimesheetService.asmx/FetchTSSubmissionReport", ReqModel, function (res) {
        if (res) {
            debugger;
            var rData = JSON.parse(res);
            if (Array.isArray(rData) && rData.length > 0) {
                var data = rData[0];
                if ((data.ExpectedSubmission || 0) > 0) {
                    $("#DivDash").show();
                    $("#divMsg").hide();
                    $("#overall").text(Math.round(data.SubmissionPercentage || 0) + "%");
                    $("#totalEmployees").text(data.TotalActiveUsers || 0);
                    $("#totalExpected").text(data.ExpectedSubmission || 0);
                    $("#actualSubmissions").text(data.ActualSubmission || 0);
                } else {
                    $("#divMsg").show();
                    $("#DivDash").hide();
                }
            } else {
                $("#divMsg").show();
                $("#DivDash").hide();
            }
        } else {
            toastr.error("Error occurred while fetching dashboard data, Please try again");
        }
    }, null, function () {
        if (callback != null)
            callback();
    }, true, true);
}

// WEEK DATE RANGE CALCULATION (FRIDAY TO THURSDAY)
function getWeekDateRange(weekNumber, year) {
    debugger;
    if (!weekNumber || !year) return null;

    // Jan 1 of calendar year
    const jan1 = new Date(year, 0, 1);

    // Find Friday ON or BEFORE Jan 1
    const day = jan1.getDay(); // 0=Sun, 5=Fri
    const diffToFriday = (day >= 5) ? (day - 5) : (day + 2);

    const firstFriday = new Date(jan1);
    firstFriday.setDate(jan1.getDate() - diffToFriday);

    // Week start (Friday)
    const startDate = new Date(firstFriday);
    startDate.setDate(firstFriday.getDate() + ((weekNumber - 1) * 7));

    // Week end (Thursday)
    const endDate = new Date(startDate);
    endDate.setDate(startDate.getDate() + 6);

    return {
        startDate: formatDateForAPI(startDate),
        endDate: formatDateForAPI(endDate),
        displayText: `${formatDateForDisplay(startDate)} to ${formatDateForDisplay(endDate)}`
    };
}

function formatDateForAPI(date) {
    // yyyy-MM-dd (for backend)
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
}

function formatDateForDisplay(date) {
    // dd-MM-yyyy (UI display)
    const dd = String(date.getDate()).padStart(2, '0');
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const yyyy = date.getFullYear();
    return `${dd}-${mm}-${yyyy}`;
}


var lastData = [];

var TSDashboardBar = function (callback) {
    debugger;
    const Display = $('input[name="Rpt"]:checked').val();
    const IsNSTREAM = $('input[name="IsNSTREAM"]:checked').val();
    const year = $('#ddlYear').val();
    const period = $('#hdnFinalPeriod').val() || $('#ddlPeriod').val(); // Use final period if available
    // Get period type from main dropdown
    const periodType = $('#ddlPeriod').val();
    const calendarYear = new Date().getFullYear();
    // Prepare date range for week period
    let dateRange = null;
    if (periodType === 'WEEK') {
        const weekNumber = $('#ddlWeek').val();
        if (weekNumber) {
            dateRange = getWeekDateRange(weekNumber, calendarYear);
        }
    }
    else if (periodType === 'CUSTOM') {
        dateRange = {
            startDate: convertDDMMYYYYToISO($('#txtStartDate').val()),
            endDate: convertDDMMYYYYToISO($('#txtEndDate').val())
        };
    }
    var ReqModel = JSON.stringify({
        'ReqModel': {
            Type: 2,
            Period: period,
            Year: year,
            Optional: Display,
            IsNSTREAM: IsNSTREAM,
            PeriodType: periodType || 'ALL', // Week, Month, Quarter, HalfYear, ALL
            StartDate: dateRange ? dateRange.startDate : null,
            EndDate: dateRange ? dateRange.endDate : null,
            WeekNumber: periodType === 'WEEK' ? $('#ddlWeek').val() : null
        }
    });

    req("Service/TimesheetService.asmx/FetchTSSubmissionReport", ReqModel, function (res) {
        if (res) {
            var rData = JSON.parse(res);
            lastData = rData;

            if (Array.isArray(rData) && rData.length > 0) {
                var hasMeaningfulData = rData.some(item => item.ExpectedSubmission > 0);

                if (hasMeaningfulData) {
                    $("#DivDash").show();
                    $("#divMsg").hide();
                    showDepartmentWiseHighcharts(rData);
                } else {
                    $("#divMsg").show();
                    $("#DivDash").hide();
                }
            } else {
                $("#divMsg").show();
                $("#DivDash").hide();
                //  toastr.warning("No department data found.");
            }
        } else {
            toastr.error("Error occured while fetching dashboard data, Please try again");
        }
    }, null, function () {
        if (callback != null) callback();
    }, true, true);
}


function showDepartmentWiseHighcharts(data) {

    const mode = $('input[name="Rpt"]:checked').val(); // 1 = Count, 2 = %

    // Round percentages & sort by actual values in ASC order
    data = data.map(x => {
        x.ActualSubmissionPercent = Math.round(x.ActualSubmissionPercent || 0);
        x.ExpectedSubmissionPercent = Math.round(x.ExpectedSubmissionPercent || 0);

        // ✅ ADD THIS: Ensure counts are integers too
        x.ExpectedSubmission = Math.round(x.ExpectedSubmission || 0);
        x.ActualSubmission = Math.round(x.ActualSubmission || 0);

        return x;
    }).sort((a, b) => {
        const valA = mode === "2" ? a.ActualSubmissionPercent : a.ActualSubmission;
        const valB = mode === "2" ? b.ActualSubmissionPercent : b.ActualSubmission;
        // return valA - valB; ASC
        return valB - valA; //DESC
    });

    const labels = data.map(x => x.department);

    const expected = data.map(x => ({
        name: x.department,
        y: mode === "2" ? (x.ExpectedSubmissionPercent || 0) : x.ExpectedSubmission,
        departmentId: x.departmentId
    }));

    const actual = data.map(x => ({
        name: x.department,
        y: mode === "2" ? (x.ActualSubmissionPercent || 0) : x.ActualSubmission,
        departmentId: x.departmentId
    }));

    const chartHeight = Math.max(labels.length * 40, 400);

    Highcharts.chart('container', {
        chart: {
            type: 'bar',
            height: chartHeight,
            marginLeft: 270
        },

        title: {
            text: `Department-wise Submission (${mode === "2" ? "%" : "Count"})`
        },

        credits: { enabled: false },

        exporting: {
            enabled: true,
            csv: {
                decimalPoint: '.',
                itemDelimiter: ',',
                lineDelimiter: '\n'
            },
            buttons: {
                contextButton: {
                    align: 'right',
                    verticalAlign: 'top',
                    menuItems: [
                        'printChart',
                        'separator',
                        'downloadPNG',
                        'downloadJPEG',
                        'downloadPDF',
                        'downloadSVG',
                        'separator',
                        'downloadCSV',
                        {
                            text: 'Download XLS',
                            onclick: function () {
                                const chart = this;

                                // Get data from chart with integers only
                                const rows = [];

                                // Header row
                                const headers = ['Category'];
                                chart.series.forEach(series => {
                                    headers.push(series.name);
                                });
                                rows.push(headers.join('\t'));

                                // Data rows - force integers
                                const categories = chart.xAxis[0].categories;
                                categories.forEach((category, index) => {
                                    const row = [category];
                                    chart.series.forEach(series => {
                                        const point = series.data[index];
                                        // ✅ Convert to integer
                                        const value = Math.round(point.y || 0);
                                        row.push(value);
                                    });
                                    rows.push(row.join('\t'));
                                });

                                // Create blob and download
                                const csvContent = rows.join('\n');
                                const blob = new Blob([csvContent], { type: 'application/vnd.ms-excel' });
                                const url = window.URL.createObjectURL(blob);
                                const a = document.createElement('a');
                                a.href = url;
                                a.download = `Department_Submissions_${mode === "2" ? "Percentage" : "Count"}.xls`;
                                document.body.appendChild(a);
                                a.click();
                                document.body.removeChild(a);
                                window.URL.revokeObjectURL(url);
                            }
                        },
                        //'downloadXLS',
                        'viewData',
                        'separator',
                        {
                            text: 'Excel (Real Chart)',
                            onclick: function () {

                                const year = $('#ddlYear').val();
                                const period = $('#hdnFinalPeriod').val() || $('#ddlPeriod').val();
                                const isNT = $('input[name="IsNSTREAM"]:checked').val();
                                const view = $('input[name="Rpt"]:checked').val();
                                const periodType = $('#ddlPeriod').val();

                                let url =
                                    `R_frmTimesheetSummary.aspx?exportExcelChart=1` +
                                    `&year=${year}` +
                                    `&period=${period}` +
                                    `&isNT=${isNT}` +
                                    `&view=${view}` +
                                    `&periodType=${periodType}`;

                                if (periodType === 'WEEK') {
                                    const weekNo = $('#ddlWeek').val();
                                    const calendarYear = new Date().getFullYear();
                                    const range = getWeekDateRange(weekNo, calendarYear);

                                    if (range) {
                                        url +=
                                            `&weekNo=${weekNo}` +
                                            `&weekStartDate=${range.startDate}` +
                                            `&weekEndDate=${range.endDate}`;
                                    }
                                } else if (periodType === 'CUSTOM') {

                                    const startDate = convertDDMMYYYYToISO($('#txtStartDate').val());
                                    const endDate = convertDDMMYYYYToISO($('#txtEndDate').val());

                                    if (startDate && endDate) {
                                        url +=
                                            `&weekStartDate=${startDate}` +
                                            `&weekEndDate=${endDate}`;
                                    }
                                }

                                window.location.href = url;

                                setTimeout(() => {
                                    window.history.replaceState({}, document.title, window.location.pathname);
                                }, 1000);
                            }
                        }
                    ]
                }
            }
        },

        xAxis: {
            categories: labels,
            title: { text: null },
            labels: {
                useHTML: true,
                align: 'right',  // 👈 move labels to right side
                reserveSpace: false,
                x: -5, // small offset so it doesn't stick to bars
                style: {
                    fontSize: '13px',
                    whiteSpace: 'nowrap',
                    textOverflow: 'ellipsis'
                }
            }

        },

        yAxis: {
            min: 0,
            max: mode === "2" ? 100 : null,
            title: {
                text: mode === "2" ? "Percentage (%)" : "Count"
            }
        },

        tooltip: {
            shared: true,
            useHTML: true,
            headerFormat: '<b>{point.key}</b><br>',
            pointFormat: mode === "2"
                ? '{series.name}: <b>{point.y}%</b><br>'
                : '{series.name}: <b>{point.y}</b><br>'
        },

        plotOptions: {
            bar: {
                borderWidth: 0,
                groupPadding: 0.12,
                dataLabels: {
                    enabled: true,
                    formatter: function () {
                        return this.y > 0
                            //? `${this.y}${mode === "2" ? '%' : ''}`
                            //: null;

                             ?`${Math.round(this.y)}${mode === "2" ? '%' : ''}`
                            : null;
                    },
                    style: {
                        fontWeight: 'bold',
                        fontSize: '12px',
                        color: '#000',
                        textOutline: 'none'
                    }
                }
            },
            series: {
                cursor: 'pointer',
                point: {
                    events: {
                        click: function () {
                            openDeptWiseReport(this.departmentId, mode);
                        }
                    }
                }
            }
        },

        legend: {
            enabled: true,
            align: 'center',
            verticalAlign: 'top'
        },

        series: mode === "2"
            ? [
                {
                    name: 'Actual Submissions',
                    data: actual,
                    color: '#3b3b3b' // black-grey
                }
            ]
            : [
                {
                    name: 'Expected Submissions',
                    data: expected,
                    color: '#ADD8F6' // light blue
                },
                {
                    name: 'Actual Submissions',
                    data: actual,
                    color: '#3b3b3b'
                }
            ]

    });

}

function exportChartWithImage(chart) {
    var svg = chart.getSVG();
    var canvas = document.createElement('canvas');
    var ctx = canvas.getContext('2d');

    var img = new Image();
    var svgBlob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    var url = URL.createObjectURL(svgBlob);

    img.onload = function () {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);

        URL.revokeObjectURL(url);

        var base64Image = canvas.toDataURL('image/png');

        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet("Chart Image");

        const imageId = workbook.addImage({
            base64: base64Image,
            extension: 'png'
        });

        worksheet.addImage(imageId, {
            tl: { col: 0, row: 0 },
            br: { col: 12, row: 25 }
        });

        workbook.xlsx.writeBuffer().then(function (buffer) {
            saveAs(new Blob([buffer]), "Department_Submission_Chart.xlsx");
        });
    };

    img.src = url;
}



function openDeptWiseReport(deptId, mode) {
    debugger;

    var year = $('#ddlYear').val();
    var period = $('#hdnFinalPeriod').val() || $('#ddlPeriod').val();
    const periodType = $('#ddlPeriod').val();
    const calendarYear = new Date().getFullYear();

    // Prepare date range for WEEK
    let dateRange = null;
    if (periodType === 'WEEK') {
        const weekNumber = $('#ddlWeek').val();
        if (weekNumber) {
            dateRange = getWeekDateRange(weekNumber, calendarYear);
        }
    }
    else if (periodType === 'CUSTOM') {
        dateRange = {
            startDate: convertDDMMYYYYToISO($('#txtStartDate').val()),
            endDate: convertDDMMYYYYToISO($('#txtEndDate').val())
        };
    }
    var type = mode === "1" ? 3 : 4;

    var ReqModel = JSON.stringify({
        ReqModel: {
            Type: type,
            DeptId: deptId,
            Period: period,
            Year: year,
            PeriodType: periodType || 'ALL',
            StartDate: dateRange ? dateRange.startDate : null,
            EndDate: dateRange ? dateRange.endDate : null
        }
    });

    req("Service/TimesheetService.asmx/TimesheetDeptWiseDrillReport", ReqModel, function (res) {
        if (!res) {
            toastr.error("Error fetching drilldown data.");
            return;
        }

        var rData = JSON.parse(res);

        if (!Array.isArray(rData) || rData.length === 0) {
            toastr.warning("No user data found for this department.");
            return;
        }

        $('#divMsg').hide();
        $('#divDrilldown').show();

        var labels = rData.map(x => x.User);
        var departmentName = [...new Set(rData.map(x => x.Department))].join(', ');

        let expected = [];
        let actual = [];
        let yAxisMax = null;
        let tooltipFormat = '';

        if (mode === "1") {
            // COUNT MODE
            expected = rData.map(x => x.ExpectedCount || 0);
            actual = rData.map(x => x.SubmissionCount || 0);
            tooltipFormat = '{series.name}: <b>{point.y}</b>';
        } else {
            // PERCENTAGE MODE
            actual = rData.map(x => x.SubmissionPercent || 0);
            yAxisMax = 100;
            tooltipFormat = '{series.name}: <b>{point.y}%</b>';
        }

        // ✅ CALCULATE DYNAMIC HEIGHT based on number of users
        const userCount = labels.length;
        const dynamicHeight = Math.max(userCount * 40, 400); // 40px per user, minimum 400px

        // ✅ UPDATE CONTAINER HEIGHT
        $('#drilldownContainer').css('height', dynamicHeight + 'px');

        Highcharts.chart('drilldownContainer', {
            chart: { type: 'bar', height: dynamicHeight },

            title: { text: `User-wise Submissions - ${departmentName}` },

            xAxis: {
                categories: labels,
                title: { text: 'Users' }
            },

            yAxis: {
                min: 0,
                max: yAxisMax,
                title: { text: mode === "2" ? 'Percentage (%)' : 'Count' }
            },

            credits: { enabled: false },

            // ADD EXPORT OPTIONS with integer formatting
            exporting: {
                enabled: true,
                csv: {
                    decimalPoint: '.',
                    itemDelimiter: ',',
                    lineDelimiter: '\n'
                },
                buttons: {
                    contextButton: {
                        menuItems: [
                            'printChart',
                            'separator',
                            'downloadPNG',
                            'downloadJPEG',
                            'downloadPDF',
                            'downloadSVG',
                            'separator',
                            'downloadCSV',
                            // CUSTOM XLS EXPORT
                            {
                                text: 'Download XLS',
                                onclick: function () {
                                    const chart = this;
                                    const rows = [];
                                    const headers = ['User'];
                                    chart.series.forEach(series => {
                                        headers.push(series.name);
                                    });
                                    rows.push(headers.join('\t'));
                                    const categories = chart.xAxis[0].categories;
                                    categories.forEach((category, index) => {
                                        const row = [category];
                                        chart.series.forEach(series => {
                                            const point = series.data[index];
                                            const value = Math.round(point.y || 0);
                                            row.push(value);
                                        });
                                        rows.push(row.join('\t'));
                                    });
                                    const csvContent = rows.join('\n');
                                    const blob = new Blob([csvContent], { type: 'application/vnd.ms-excel' });
                                    const url = window.URL.createObjectURL(blob);
                                    const a = document.createElement('a');
                                    a.href = url;
                                    a.download = `User_Submissions_${departmentName}_${mode === "2" ? "Percentage" : "Count"}.xls`;
                                    document.body.appendChild(a);
                                    a.click();
                                    document.body.removeChild(a);
                                    window.URL.revokeObjectURL(url);
                                }
                            },
                            'viewData'
                        ]
                    }
                }
            },

            tooltip: {
                shared: true,
                pointFormat: tooltipFormat
            },

            legend: {
                enabled: true,
                align: 'center',
                verticalAlign: 'top'
            },

            plotOptions: {
                bar: {
                    borderWidth: 0,
                    groupPadding: 0.15,
                    dataLabels: {
                        enabled: true,
                        formatter: function () {
                            if (this.y <= 0) return null;
                            return mode === "2" ? `${this.y}%` : this.y;
                        },
                        style: {
                            fontWeight: 'bold',
                            color: '#000',
                            textOutline: 'none',
                            fontSize: '12px'
                        }
                    }
                }
            },

            // ⭐ KEY FIX HERE
            series: mode === "2"
                ? [
                    {
                        name: 'Actual Submissions',
                        data: actual,
                        color: '#3b3b3b'
                    }
                ]
                : [
                    {
                        name: 'Expected Submissions',
                        data: expected,
                        color: '#ADD8F6'
                    },
                    {
                        name: 'Actual Submissions',
                        data: actual,
                        color: '#3b3b3b'
                    }
                ]
        });

    }, null, null, true, true);
}

$('#btnBack').click(function () {
    $('#divDrilldown').hide();
});