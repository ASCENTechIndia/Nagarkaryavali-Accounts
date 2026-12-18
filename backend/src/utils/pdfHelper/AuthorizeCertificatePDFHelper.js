const fs = require("fs");
const path = require("path");
const puppeteer = require("puppeteer");
const Handlebars = require("handlebars");

const formatCurrency = (val) => {
  if (!val && val !== 0) return "0";
  const num = Number(String(val).replace(/,/g, ""));
  if (isNaN(num)) return val;
  return num.toLocaleString("en-IN");
};

const formatDate = (dateVal) => {
  if (!dateVal) return "";
  try {
    const d = new Date(dateVal);
    if (isNaN(d.getTime())) return String(dateVal);
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yyyy = d.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  } catch {
    return String(dateVal);
  }
};

const AuthorizeCertificatePDFHelper = async ({ values, ulbInfo }) => {
  try {
    const rawDecision = String(values.finalDecision || "")
      .trim()
      .toLowerCase();
    const flag = String(values.fisibleFlag || "")
      .trim()
      .toUpperCase();

    const isApproved =
      rawDecision === "approved" ||
      rawDecision === "accept" ||
      rawDecision === "a" ||
      flag === "A";

    const htmlData = {
      corporationName: ulbInfo?.ABC_MUNICIPAL_TEXT || "धुळे महानगरपालिका",

      registerNumber: values.registerNumber || "",

      currentDate:
        formatDate(values.currentDate) ||
        new Date().toLocaleDateString("en-GB"),

      isApproved,

      departmentName: values.departmentName || "",
      workName: values.workName || "",
      workType: values.workType || "",
      proposalNo: values.proposalNo || "",
      requiredFunds: formatCurrency(values.requiredFunds),
      accountHead: values.accountHead || "",
      isAccountHeadApproved: values.isAccountHeadApproved || "",

      savedProvision: formatCurrency(values.savedProvision),
      savedRemaining: formatCurrency(values.savedRemaining),
      savedTotalRemaining: formatCurrency(values.savedTotalRemaining),
      accountProvision: formatCurrency(values.accountProvision),
      workProvision: formatCurrency(values.workProvision),
      availableBalance: formatCurrency(values.availableBalance),
      remainingProvision: formatCurrency(values.remainingProvision),

      rejectionReason: values.rejectionReason || "-",

      aoName: values.aoName || "",
      designation: values.designation || "",
    };

    const templatePath = path.resolve(
      __dirname,
      "../../templates/AuthorizeCertificate.html"
    );
    const templateHtml = fs.readFileSync(templatePath, "utf8");
    const template = Handlebars.compile(templateHtml);
    const html = template(htmlData);

    const chromePath = path.resolve(
      __dirname,
      "../../../node_modules/puppeteer/.cache/puppeteer/chrome/win64-135.0.7049.84/chrome-win64/chrome.exe"
    );

    const launchOptions = {
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    };

    if (fs.existsSync(chromePath)) {
      launchOptions.executablePath = chromePath;
    }

    const browser = await puppeteer.launch(launchOptions);
    const page = await browser.newPage();

    await page.setContent(html, {
      waitUntil: "networkidle0",
    });

    const pdfBuffer = await page.pdf({
      format: "A4",
      landscape: false,
      printBackground: true,
      margin: {
        top: "20px",
        right: "20px",
        bottom: "20px",
        left: "20px",
      },
    });

    await page.close();
    await browser.close();

    const outputDir = path.resolve(__dirname, "../../../public/pdf");
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    const fileName = `Authorize_${isApproved ? "Approved" : "Rejected"}_${Date.now()}.pdf`;
    const filePath = path.join(outputDir, fileName);

    fs.writeFileSync(filePath, pdfBuffer);

    return {
      fileName,
      filePath,
    };
  } catch (error) {
    console.log("AUTHORIZE PDF ERROR :", error);
    throw error;
  }
};

module.exports = {
  AuthorizeCertificatePDFHelper,
};