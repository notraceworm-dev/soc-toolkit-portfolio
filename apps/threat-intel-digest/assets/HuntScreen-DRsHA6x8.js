import{r as x,j as s,E as N,C as b,a as q,b as _}from"./index-Ru1k2wmF.js";const D=[{techniqueId:"T1566",title:"Phishing delivery volume by sender domain",kql:`EmailEvents
| where Timestamp > ago(<lookback>)
| where DeliveryAction in ("Delivered", "Blocked")
| summarize total = count(), delivered = countif(DeliveryAction == "Delivered"), blocked = countif(DeliveryAction == "Blocked") by SenderFromDomain, SenderFromAddress
| where total >= 5
| order by delivered desc
| take 100`,spl:`index=email sourcetype=o365:exchange:message_trace earliest=<earliest>
| stats count(eval(action="Delivered")) as delivered count(eval(action="Blocked")) as blocked by sender_domain, sender
| where delivered >= 5
| sort - delivered`,notes:"Baseline a spike in mail from a newly seen sender domain, then pivot on message IDs."},{techniqueId:"T1566.001",title:"Spearphishing attachments with executable or container types",kql:`EmailAttachmentInfo
| where Timestamp > ago(<lookback>)
| where FileType in ("exe", "dll", "js", "jse", "vbs", "lnk", "iso", "img", "hta", "scr", "ps1", "bat", "cmd", "docm", "xlsm", "one", "zip", "rar")
| project Timestamp, SenderFromAddress, RecipientEmailAddress, FileName, FileType, SHA256, NetworkMessageId
| order by Timestamp desc
| take 200`,spl:`index=email sourcetype=o365:exchange:message_trace earliest=<earliest>
| where match(file_type, "(?i)^(exe|dll|js|jse|vbs|lnk|iso|img|hta|scr|ps1|bat|cmd|docm|xlsm|one|zip|rar)$")
| stats count by sender, recipient, file_name, file_type
| sort - count`,notes:"Container files (ISO/IMG) and LNK are the usual loader path for phishing campaigns."},{techniqueId:"T1566.002",title:"Phishing links clicked or delivered",kql:`EmailUrlInfo
| where Timestamp > ago(<lookback>)
| join kind=leftouter (
    UrlClickEvents
    | where Timestamp > ago(<lookback>)
    | project NetworkMessageId, AccountUpn, ActionType, IPAddress
  ) on NetworkMessageId
| project Timestamp, Url, UrlDomain, AccountUpn, ActionType, IPAddress
| order by Timestamp desc
| take 200`,spl:`index=proxy sourcetype=bluecoat:proxysg:access earliest=<earliest>
| where match(url, "(?i)(login|verify|secure|invoice|sharepoint|onedrive)")
| stats count values(user) as users by url, dest
| sort - count`,notes:"Join delivery with clicks to find users who actually opened the lure."},{techniqueId:"T1204.001",title:"Users clicking newly registered or low-reputation links",kql:`UrlClickEvents
| where Timestamp > ago(<lookback>)
| where ActionType == "ClickAllowed"
| summarize clicks = count(), users = dcount(AccountUpn) by Url
| order by clicks desc
| take 100`,spl:`index=email sourcetype=o365:exchange:tracking earliest=<earliest>
| where action="ClickAllowed"
| stats count dc(user) as users by url, url_domain
| sort - count`,notes:"Prioritise domains that are not in the corporate allow-list."},{techniqueId:"T1204.002",title:"User-launched binaries from mail, download or temp paths",kql:`DeviceProcessEvents
| where Timestamp > ago(<lookback>)
| where FolderPath has_any (@"\\Downloads\\", @"\\AppData\\Local\\Temp\\", @"\\Content.Outlook\\", @"\\Users\\Public\\")
| where FileName endswith ".exe" or FileName endswith ".scr" or FileName endswith ".lnk"
| project Timestamp, DeviceName, AccountName, FileName, FolderPath, ProcessCommandLine, InitiatingProcessFileName
| take 200`,spl:`index=endpoint sourcetype=win:process earliest=<earliest>
| where match(folder_path, "(?i)(\\\\Downloads\\\\|\\\\AppData\\\\Local\\\\Temp\\\\|\\\\Content.Outlook\\\\)")
| where match(file_name, "(?i)\\.(exe|scr|lnk)$")
| stats count by host, user, file_name, folder_path
| sort - count`,notes:"Running from Outlook cache or Downloads is normal for installers, so review the parent process."},{techniqueId:"T1059.001",title:"PowerShell with encoded or download cradles",kql:`DeviceProcessEvents
| where Timestamp > ago(<lookback>)
| where FileName =~ "powershell.exe" or FileName =~ "pwsh.exe"
| where ProcessCommandLine has_any ("-enc", "-encodedcommand", "FromBase64String", "DownloadString", "IEX", "Invoke-WebRequest", "Net.WebClient", "hidden")
| project Timestamp, DeviceName, AccountName, ProcessCommandLine, InitiatingProcessFileName
| take 200`,spl:`index=windows sourcetype=WinEventLog:Security earliest=<earliest>
| search EventCode=4688
| where match(CommandLine, "(?i)powershell.*(-enc|-encodedcommand|frombase64string|downloadstring|invoke-webrequest|net\\.webclient)")
| stats count min(_time) as first_seen max(_time) as last_seen values(CommandLine) as commands by ComputerName, Account_Name
| sort - count`,notes:"Base64 and download cradle flags are high-signal; confirm the parent process and network egress."},{techniqueId:"T1059.003",title:"Suspicious cmd.exe command lines",kql:`DeviceProcessEvents
| where Timestamp > ago(<lookback>)
| where FileName =~ "cmd.exe"
| where ProcessCommandLine has_any ("/c", "certutil", "bitsadmin", "curl", "mshta", "regsvr32", "wmic", "vssadmin")
| project Timestamp, DeviceName, AccountName, ProcessCommandLine, InitiatingProcessFileName
| take 200`,spl:`index=windows sourcetype=WinEventLog:Security earliest=<earliest>
| search EventCode=4688
| where match(CommandLine, "(?i)cmd\\.exe.*(certutil|bitsadmin|curl|mshta|regsvr32|wmic|vssadmin)")
| stats count values(CommandLine) as commands by ComputerName, Account_Name
| sort - count`,notes:"cmd.exe as a launcher for LOLBins is the common loader pattern."},{techniqueId:"T1059.005",title:"Office applications spawning script hosts",kql:`DeviceProcessEvents
| where Timestamp > ago(<lookback>)
| where InitiatingProcessFileName in ("winword.exe", "excel.exe", "powerpnt.exe", "outlook.exe")
| where FileName in ("wscript.exe", "cscript.exe", "mshta.exe", "powershell.exe", "cmd.exe", "rundll32.exe", "regsvr32.exe")
| project Timestamp, DeviceName, AccountName, InitiatingProcessFileName, FileName, ProcessCommandLine
| take 200`,spl:`index=endpoint sourcetype=win:process earliest=<earliest>
| where match(parent_process, "(?i)(winword|excel|powerpnt|outlook)\\.exe$")
| where match(process_name, "(?i)(wscript|cscript|mshta|powershell|cmd|rundll32|regsvr32)\\.exe$")
| stats count values(command_line) as commands by host, user, parent_process, process_name
| sort - count`,notes:"Macro execution almost always shows an Office parent with a script host child."},{techniqueId:"T1059.007",title:"JavaScript and JScript execution",kql:`DeviceProcessEvents
| where Timestamp > ago(<lookback>)
| where FileName in ("wscript.exe", "cscript.exe")
| where ProcessCommandLine has_any (".js", ".jse", ".wsf", "//e:jscript", "//b")
| project Timestamp, DeviceName, AccountName, ProcessCommandLine, InitiatingProcessFileName
| take 200`,spl:`index=endpoint sourcetype=win:process earliest=<earliest>
| where match(process_name, "(?i)(wscript|cscript)\\.exe$")
| where match(command_line, "(?i)\\.(js|jse|wsf)($|\\s)")
| stats count values(command_line) as commands by host, user
| sort - count`,notes:"JScript files are frequently dropped from archives and launched by LNK files."},{techniqueId:"T1047",title:"WMI process creation and remote execution",kql:`DeviceProcessEvents
| where Timestamp > ago(<lookback>)
| where FileName =~ "wmic.exe" or InitiatingProcessFileName =~ "wmiprvse.exe"
| where ProcessCommandLine has_any ("process call create", "/node:", "powershell", "cmd.exe")
| project Timestamp, DeviceName, AccountName, ProcessCommandLine, InitiatingProcessFileName
| take 200`,spl:`index=windows sourcetype=WinEventLog:Security earliest=<earliest>
| search EventCode=4688
| where match(CommandLine, "(?i)(wmic\\.exe.*process call create|wmiprvse\\.exe)")
| stats count values(CommandLine) as commands by ComputerName, Account_Name
| sort - count`,notes:"Remote WMI creates processes with wmiprvse.exe as the parent."},{techniqueId:"T1053.005",title:"Scheduled tasks created from unusual paths",kql:`DeviceProcessEvents
| where Timestamp > ago(<lookback>)
| where FileName =~ "schtasks.exe"
| where ProcessCommandLine has "/create"
| where ProcessCommandLine has_any (@"\\AppData\\", @"\\Temp\\", @"\\Users\\Public\\", "powershell", "cmd.exe /c", @"\\")
| project Timestamp, DeviceName, AccountName, ProcessCommandLine, InitiatingProcessFileName
| take 200`,spl:`index=windows sourcetype=WinEventLog:Security earliest=<earliest>
| search EventCode=4698
| where match(TaskContent, "(?i)(appdata|\\\\temp\\\\|users\\\\public|powershell|cmd\\.exe)")
| stats count values(TaskName) as tasks by ComputerName, Account_Name
| sort - count`,notes:"Event 4698 on the endpoint is more reliable than schtasks.exe alone."},{techniqueId:"T1053.003",title:"Cron jobs added on Linux hosts",kql:`DeviceProcessEvents
| where Timestamp > ago(<lookback>)
| where FileName in ("crontab", "sh", "bash")
| where ProcessCommandLine has_any ("crontab", "/etc/cron", "curl", "wget", "base64 -d")
| project Timestamp, DeviceName, AccountName, ProcessCommandLine, InitiatingProcessFileName
| take 200`,spl:`index=linux sourcetype=linux_audit earliest=<earliest>
| where match(command, "(?i)(crontab|/etc/cron)") OR match(exe, "(?i)/(curl|wget)$")
| stats count values(comm) as commands by host, user
| sort - count`,notes:"Watch for cron entries that fetch or decode a payload."},{techniqueId:"T1543.003",title:"New or modified Windows services",kql:`DeviceProcessEvents
| where Timestamp > ago(<lookback>)
| where FileName in ("sc.exe", "net.exe", "net1.exe", "powershell.exe")
| where ProcessCommandLine has_any ("create", "config", "start", "New-Service", "binPath")
| project Timestamp, DeviceName, AccountName, ProcessCommandLine, InitiatingProcessFileName
| take 200`,spl:`index=windows sourcetype=WinEventLog:System earliest=<earliest>
| search EventCode=7045
| stats count values(Service_File_Name) as binaries by host, Service_Name
| sort - count`,notes:"Event 7045 records the binary path of every new service."},{techniqueId:"T1547.001",title:"Registry Run key and startup folder persistence",kql:`DeviceRegistryEvents
| where Timestamp > ago(<lookback>)
| where RegistryKey has_any (@"\\CurrentVersion\\Run", @"\\CurrentVersion\\RunOnce", @"\\Explorer\\StartupApproved")
| where ActionType == "RegistryValueSet"
| project Timestamp, DeviceName, ActionType, RegistryKey, RegistryValueName, RegistryValueData, InitiatingProcessFileName
| take 200`,spl:`index=windows sourcetype=WinEventLog:Security earliest=<earliest>
| search EventCode=4657
| where match(Object_Name, "(?i)\\\\CurrentVersion\\\\Run")
| stats count values(New_Value) as values by host, Object_Name, Process_Name
| sort - count`,notes:"Run keys are also written by legitimate installers; compare the writing process."},{techniqueId:"T1546.003",title:"WMI event subscription persistence",kql:`DeviceEvents
| where Timestamp > ago(<lookback>)
| where ActionType in ("WmiEventSubscription", "WmiPersistentSubscription")
| project Timestamp, DeviceName, ActionType, AdditionalFields, InitiatingProcessFileName
| take 200`,spl:`index=windows sourcetype=WinEventLog:WMI earliest=<earliest>
| search "EventID=5861" OR "EventID=5860"
| stats count values(Query) as queries by host, Consumer
| sort - count`,notes:"WMI subscriptions survive reboots and are invisible to autoruns unless checked explicitly."},{techniqueId:"T1505.003",title:"Web server spawning shells",kql:`DeviceProcessEvents
| where Timestamp > ago(<lookback>)
| where InitiatingProcessFileName in ("w3wp.exe", "httpd.exe", "apache2", "nginx", "tomcat.exe", "java.exe")
| where FileName in ("cmd.exe", "powershell.exe", "sh", "bash", "certutil.exe", "whoami.exe")
| project Timestamp, DeviceName, AccountName, InitiatingProcessFileName, FileName, ProcessCommandLine
| take 200`,spl:`index=linux sourcetype=linux_audit earliest=<earliest>
| where match(exe, "(?i)/(sh|bash|curl|wget)$") AND match(parent_exe, "(?i)/(apache2|nginx|httpd|java|tomcat)$")
| stats count values(comm) as commands by host, parent_exe
| sort - count`,notes:"A web shell is visible as a web server process spawning a shell."},{techniqueId:"T1190",title:"WAF exploitation attempts against public applications",kql:`CommonSecurityLog
| where TimeGenerated > ago(<lookback>)
| where DeviceAction in ("blocked", "Blocked", "deny", "Drop")
| where RequestURL has_any ("/cgi-bin/", "/owa/", "/autodiscover", "/dana-na/", "/remote/", "/.+", "../")
| summarize attempts = count(), sources = dcount(SourceIP) by DestinationIP, RequestURL
| order by attempts desc
| take 100`,spl:`index=waf sourcetype=waf:access earliest=<earliest>
| where match(url, "(?i)(/cgi-bin/|/owa/|/autodiscover|/dana-na/|/remote/|\\.\\./)")
| stats count dc(src) as sources by dest, url, action
| sort - count`,notes:"Blocked attempts still tell you which appliances are being probed."},{techniqueId:"T1218.011",title:"Rundll32 executing script or remote content",kql:`DeviceProcessEvents
| where Timestamp > ago(<lookback>)
| where FileName =~ "rundll32.exe"
| where ProcessCommandLine has_any ("javascript:", "vbscript:", "shell32.dll", "url.dll", ".dll,", "http")
| project Timestamp, DeviceName, AccountName, ProcessCommandLine, InitiatingProcessFileName
| take 200`,spl:`index=endpoint sourcetype=win:process earliest=<earliest>
| where process_name="rundll32.exe"
| where match(command_line, "(?i)(javascript:|vbscript:|url\\.dll|http)")
| stats count values(command_line) as commands by host, user
| sort - count`,notes:"rundll32 with a script protocol or a downloaded DLL is almost always malicious."},{techniqueId:"T1218.005",title:"Mshta executing inline or remote HTA",kql:`DeviceProcessEvents
| where Timestamp > ago(<lookback>)
| where FileName =~ "mshta.exe"
| where ProcessCommandLine has_any ("http", "javascript:", "vbscript:", ".hta")
| project Timestamp, DeviceName, AccountName, ProcessCommandLine, InitiatingProcessFileName
| take 200`,spl:`index=endpoint sourcetype=win:process earliest=<earliest>
| where process_name="mshta.exe"
| where match(command_line, "(?i)(http|javascript:|vbscript:|\\.hta)")
| stats count values(command_line) as commands by host, user
| sort - count`,notes:"mshta is a signed binary that runs HTA and script payloads."},{techniqueId:"T1218.010",title:"Regsvr32 Squiblydoo scriptlet execution",kql:`DeviceProcessEvents
| where Timestamp > ago(<lookback>)
| where FileName =~ "regsvr32.exe"
| where ProcessCommandLine has_any ("scrobj.dll", "/i:http", "http://", "https://")
| project Timestamp, DeviceName, AccountName, ProcessCommandLine, InitiatingProcessFileName
| take 200`,spl:`index=endpoint sourcetype=win:process earliest=<earliest>
| where process_name="regsvr32.exe"
| where match(command_line, "(?i)(scrobj\\.dll|/i:http|https?://)")
| stats count values(command_line) as commands by host, user
| sort - count`,notes:"Squiblydoo uses scrobj.dll with a remote scriptlet."},{techniqueId:"T1071.001",title:"Beaconing over HTTP to a new destination",kql:`DeviceNetworkEvents
| where Timestamp > ago(<lookback>)
| where ActionType == "ConnectionSuccess"
| where RemotePort in (80, 443, 8080, 8443)
| summarize connections = count(), firstSeen = min(Timestamp), lastSeen = max(Timestamp) by RemoteIP, RemoteUrl, InitiatingProcessFileName
| where connections between (10 .. 10000)
| order by connections desc
| take 100`,spl:`index=proxy sourcetype=bluecoat:proxysg:access earliest=<earliest>
| stats count min(_time) as first_seen max(_time) as last_seen by dest, url, process
| where count >= 10
| sort - count`,notes:"Regular intervals and fixed sizes are stronger than raw volume."},{techniqueId:"T1071.004",title:"DNS queries to newly seen domains",kql:`DnsEvents
| where TimeGenerated > ago(<lookback>)
| where SubType == "LookupQuery"
| summarize lookups = count(), clients = dcount(ClientIP) by Name
| where lookups >= 20
| order by lookups desc
| take 100`,spl:`index=dns sourcetype=dns:query earliest=<earliest>
| stats count dc(src) as clients by query
| where count >= 20
| sort - count`,notes:"High-volume lookups for one domain can be beaconing or DGA activity."},{techniqueId:"T1568.002",title:"Algorithmically generated domain lookups",kql:`DnsEvents
| where TimeGenerated > ago(<lookback>)
| where Name matches regex @"^[a-z0-9]{12,}\\.(com|net|org|info|biz)$"
| summarize lookups = count(), clients = dcount(ClientIP) by Name
| order by lookups desc
| take 100`,spl:`index=dns sourcetype=dns:query earliest=<earliest>
| where match(query, "^[a-z0-9]{12,}\\.(com|net|org|info|biz)$")
| stats count dc(src) as clients by query
| sort - count`,notes:"Long random labels are a cheap DGA indicator; tune the length threshold."},{techniqueId:"T1105",title:"Ingress tool transfer via scripting or utilities",kql:`DeviceProcessEvents
| where Timestamp > ago(<lookback>)
| where ProcessCommandLine has_any ("certutil -urlcache", "bitsadmin /transfer", "Invoke-WebRequest", "DownloadFile", "wget http", "curl http", "Start-BitsTransfer")
| project Timestamp, DeviceName, AccountName, ProcessCommandLine, InitiatingProcessFileName
| take 200`,spl:`index=endpoint sourcetype=win:process earliest=<earliest>
| where match(command_line, "(?i)(certutil.*-urlcache|bitsadmin.*/transfer|invoke-webrequest|downloadfile|wget\\s+http|curl\\s+http|start-bitstransfer)")
| stats count values(command_line) as commands by host, user
| sort - count`,notes:"Tool transfer is the step between initial access and execution."},{techniqueId:"T1571",title:"Connections to non-standard destination ports",kql:`DeviceNetworkEvents
| where Timestamp > ago(<lookback>)
| where ActionType == "ConnectionSuccess"
| where RemotePort !in (80, 443, 53, 22, 25, 587, 993, 3389, 445, 139, 123)
| summarize connections = count() by RemoteIP, RemotePort, InitiatingProcessFileName
| order by connections desc
| take 100`,spl:`index=firewall sourcetype=pan:traffic earliest=<earliest>
| where dest_port NOT IN (80,443,53,22,25,587,993,3389,445,139,123)
| stats count by dest, dest_port, app
| sort - count`,notes:"Rank unusual ports by volume and process to spot C2 on 8080/4444/8443-style ports."},{techniqueId:"T1090",title:"Internal or external proxy use",kql:`DeviceNetworkEvents
| where Timestamp > ago(<lookback>)
| where RemotePort in (1080, 3128, 8080, 8888, 9050)
| summarize connections = count() by DeviceName, RemoteIP, RemotePort, InitiatingProcessFileName
| order by connections desc
| take 100`,spl:`index=firewall sourcetype=pan:traffic earliest=<earliest>
| where dest_port IN (1080,3128,8080,8888,9050)
| stats count by src, dest, dest_port, app
| sort - count`,notes:"Proxy ports are used for tunnelling and for hiding the true C2 endpoint."},{techniqueId:"T1102",title:"C2 through legitimate web services",kql:`DeviceNetworkEvents
| where Timestamp > ago(<lookback>)
| where RemoteUrl has_any ("pastebin.com", "telegram.org", "discord.com/api", "dropbox.com", "docs.google.com", "notion.site", "githubusercontent.com")
| summarize connections = count() by DeviceName, RemoteUrl, InitiatingProcessFileName
| order by connections desc
| take 100`,spl:`index=proxy sourcetype=bluecoat:proxysg:access earliest=<earliest>
| where match(dest, "(?i)(pastebin\\.com|telegram\\.org|discord\\.com|dropbox\\.com|docs\\.google\\.com|notion\\.site|githubusercontent\\.com)")
| stats count by src, dest, url, process
| sort - count`,notes:"Legitimate hosting is abused so the destination reputation looks clean."}],C=[{techniqueId:"T1003.001",title:"LSASS memory access and dump tools",kql:`DeviceEvents
| where Timestamp > ago(<lookback>)
| where ActionType == "ProcessAccess"
| where FileName =~ "lsass.exe"
| where InitiatingProcessFileName in ("procdump.exe", "procdump64.exe", "rundll32.exe", "taskmgr.exe", "powershell.exe", "cmd.exe")
| project Timestamp, DeviceName, AccountName, InitiatingProcessFileName, AdditionalFields
| take 200`,spl:`index=endpoint sourcetype=win:sysmon earliest=<earliest>
| search EventCode=10 TargetImage="*\\\\lsass.exe"
| where match(SourceImage, "(?i)(procdump|rundll32|taskmgr|powershell|cmd)\\.exe$")
| stats count values(SourceImage) as sources by host, SourceProcessId
| sort - count`,notes:"Only a handful of processes legitimately open LSASS; everything else needs a reason."},{techniqueId:"T1110.003",title:"Password spraying across many accounts",kql:`SigninLogs
| where TimeGenerated > ago(<lookback>)
| where ResultType != "0"
| summarize failed = count(), accounts = dcount(UserPrincipalName) by IPAddress, bin(TimeGenerated, 1h)
| where accounts >= 10
| order by accounts desc
| take 100`,spl:`index=azure sourcetype=azure:aad:signin earliest=<earliest>
| where ResultType != 0
| bin _time span=1h
| stats count dc(user) as accounts by src_ip, _time
| where accounts >= 10
| sort - accounts`,notes:"Spraying shows one source touching many accounts with few attempts each."},{techniqueId:"T1078",title:"Successful sign-ins from new or risky locations",kql:`SigninLogs
| where TimeGenerated > ago(<lookback>)
| where ResultType == "0"
| where RiskLevelDuringSignIn in ("medium", "high")
| project TimeGenerated, UserPrincipalName, IPAddress, Location, AppDisplayName, RiskLevelDuringSignIn
| take 200`,spl:`index=azure sourcetype=azure:aad:signin earliest=<earliest>
| where ResultType=0 AND (risk_level="medium" OR risk_level="high")
| stats count values(app) as apps by user, src_ip, location
| sort - count`,notes:"A successful sign-in from a risky location is more urgent than a failed one."},{techniqueId:"T1556.006",title:"MFA prompts without a completed sign-in",kql:`SigninLogs
| where TimeGenerated > ago(<lookback>)
| where AuthenticationRequirement == "multiFactorAuthentication"
| where ResultType != "0"
| summarize prompts = count(), apps = dcount(AppDisplayName) by UserPrincipalName, IPAddress
| where prompts >= 5
| order by prompts desc
| take 100`,spl:`index=azure sourcetype=azure:aad:signin earliest=<earliest>
| where auth_requirement="multiFactorAuthentication" AND ResultType!=0
| stats count dc(app) as apps by user, src_ip
| where count >= 5
| sort - count`,notes:"Repeated MFA prompts from one source is the signature of MFA fatigue."},{techniqueId:"T1557.001",title:"LLMNR and NBT-NS name resolution poisoning",kql:`DeviceNetworkEvents
| where Timestamp > ago(<lookback>)
| where RemotePort in (5355, 137, 138)
| summarize requests = count(), devices = dcount(DeviceName) by RemoteIP
| where requests >= 50
| order by requests desc
| take 100`,spl:`index=network sourcetype=zeek:conn earliest=<earliest>
| where dest_port IN (5355,137,138)
| stats count dc(src) as devices by dest
| where count >= 50
| sort - count`,notes:"A single host answering many LLMNR queries is likely running Responder."},{techniqueId:"T1021.001",title:"Remote Desktop logons",kql:`DeviceLogonEvents
| where Timestamp > ago(<lookback>)
| where LogonType == "RemoteInteractive"
| summarize logons = count(), devices = dcount(DeviceName) by AccountName, RemoteIP
| where logons >= 3
| order by logons desc
| take 100`,spl:`index=windows sourcetype=WinEventLog:Security earliest=<earliest>
| search EventCode=4624 Logon_Type=10
| stats count dc(ComputerName) as devices by Account_Name, Source_Network_Address
| where count >= 3
| sort - count`,notes:"RDP from an unexpected workstation to a server is a common lateral hop."},{techniqueId:"T1021.002",title:"SMB administrative share access",kql:`SecurityEvent
| where TimeGenerated > ago(<lookback>)
| where EventID == 5140
| where EventData has_any ("ADMIN$", "IPC$", "C$")
| summarize accesses = count() by Account, IpAddress, Computer
| order by accesses desc
| take 100`,spl:`index=windows sourcetype=WinEventLog:Security earliest=<earliest>
| search EventCode=5140
| where match(Share_Name, "(?i)^(ADMIN\\$|C\\$|IPC\\$)$")
| stats count values(Share_Name) as shares by Account_Name, Source_Network_Address, ComputerName
| sort - count`,notes:"Admin share access from a workstation is unusual outside patching windows."},{techniqueId:"T1021.006",title:"WinRM and remote PowerShell sessions",kql:`DeviceProcessEvents
| where Timestamp > ago(<lookback>)
| where InitiatingProcessFileName =~ "wsmprovhost.exe"
| where FileName in ("powershell.exe", "cmd.exe", "whoami.exe", "net.exe", "nltest.exe")
| project Timestamp, DeviceName, AccountName, InitiatingProcessFileName, FileName, ProcessCommandLine
| take 200`,spl:`index=windows sourcetype=WinEventLog:Security earliest=<earliest>
| search EventCode=4688
| where match(Parent_Process_Name, "(?i)wsmprovhost\\.exe$")
| stats count values(CommandLine) as commands by ComputerName, Account_Name
| sort - count`,notes:"wsmprovhost is the parent for WinRM child processes."},{techniqueId:"T1570",title:"Executable transfer to remote hosts",kql:`DeviceFileEvents
| where Timestamp > ago(<lookback>)
| where ActionType == "FileCreated"
| where FileName endswith ".exe" or FileName endswith ".dll" or FileName endswith ".ps1"
| summarize files = count(), names = make_set(FileName, 10) by DeviceName, FolderPath
| where files >= 5
| order by files desc
| take 100`,spl:`index=endpoint sourcetype=win:sysmon earliest=<earliest>
| search EventCode=11
| where match(TargetFilename, "(?i)\\.(exe|dll|ps1)$")
| stats count values(TargetFilename) as files by host, Image
| where count >= 5
| sort - count`,notes:"Look for tooling written to ADMIN$ or to multiple hosts in a short window."},{techniqueId:"T1112",title:"Registry modification in sensitive hives",kql:`DeviceRegistryEvents
| where Timestamp > ago(<lookback>)
| where ActionType == "RegistryValueSet"
| where RegistryKey has_any (@"\\SYSTEM\\CurrentControlSet\\Services\\", @"\\Windows\\CurrentVersion\\Policies\\", @"\\Windows Defender\\", @"\\Image File Execution Options\\")
| project Timestamp, DeviceName, AccountName, RegistryKey, RegistryValueName, RegistryValueData, InitiatingProcessFileName
| take 200`,spl:`index=endpoint sourcetype=win:sysmon earliest=<earliest>
| search EventCode=13
| where match(TargetObject, "(?i)(\\\\SYSTEM\\\\CurrentControlSet\\\\Services\\\\|\\\\Windows\\\\CurrentVersion\\\\Policies\\\\|\\\\Windows Defender\\\\|Image File Execution Options)")
| stats count values(Details) as values by host, TargetObject, Image
| sort - count`,notes:"Service and Defender registry keys are high-value persistence and evasion targets."},{techniqueId:"T1055",title:"Remote thread creation and process injection",kql:`DeviceEvents
| where Timestamp > ago(<lookback>)
| where ActionType in ("CreateRemoteThread", "ProcessInjection")
| project Timestamp, DeviceName, AccountName, ActionType, InitiatingProcessFileName, FileName
| take 200`,spl:`index=endpoint sourcetype=win:sysmon earliest=<earliest>
| search EventCode=8
| stats count by host, SourceImage, TargetImage
| where count >= 1
| sort - count`,notes:"Injection into browser or office processes is especially suspicious."},{techniqueId:"T1620",title:"Reflective DLL loading from temp paths",kql:`DeviceImageLoadEvents
| where Timestamp > ago(<lookback>)
| where FolderPath has_any (@"\\Temp\\", @"\\Downloads\\", @"\\AppData\\Local\\")
| where InitiatingProcessFileName in ("rundll32.exe", "regsvr32.exe", "powershell.exe", "wscript.exe")
| project Timestamp, DeviceName, FileName, FolderPath, InitiatingProcessFileName
| take 200`,spl:`index=endpoint sourcetype=win:sysmon earliest=<earliest>
| search EventCode=7
| where match(ImageLoaded, "(?i)(\\\\Temp\\\\|\\\\Downloads\\\\|\\\\AppData\\\\Local\\\\)")
| where match(Image, "(?i)(rundll32|regsvr32|powershell|wscript)\\.exe$")
| stats count by host, Image, ImageLoaded
| sort - count`,notes:"DLLs loaded from user-writable paths bypass signature checks."},{techniqueId:"T1546.012",title:"Image File Execution Options hijack",kql:`DeviceRegistryEvents
| where Timestamp > ago(<lookback>)
| where RegistryKey has @"\\Image File Execution Options\\"
| where RegistryValueName == "Debugger"
| project Timestamp, DeviceName, AccountName, RegistryKey, RegistryValueData, InitiatingProcessFileName
| take 200`,spl:`index=endpoint sourcetype=win:sysmon earliest=<earliest>
| search EventCode=13
| where match(TargetObject, "(?i)Image File Execution Options.*Debugger")
| stats count values(Details) as debuggers by host, TargetObject
| sort - count`,notes:"A Debugger value under IFEO redirects execution of a trusted binary."},{techniqueId:"T1546.008",title:"Accessibility binary replaced or launched by winlogon",kql:`DeviceProcessEvents
| where Timestamp > ago(<lookback>)
| where FileName in ("sethc.exe", "utilman.exe", "osk.exe", "magnify.exe", "narrator.exe", "displayswitch.exe")
| where InitiatingProcessFileName == "winlogon.exe"
| project Timestamp, DeviceName, AccountName, FileName, ProcessCommandLine, InitiatingProcessFileName
| take 100`,spl:`index=endpoint sourcetype=win:sysmon earliest=<earliest>
| search EventCode=1
| where match(Image, "(?i)(sethc|utilman|osk|magnify|narrator|displayswitch)\\.exe$")
| where match(ParentImage, "(?i)winlogon\\.exe$")
| stats count by host, Image, CommandLine
| sort - count`,notes:"Accessibility binaries at the logon screen are a classic backdoor."},{techniqueId:"T1136.001",title:"Local account creation",kql:`SecurityEvent
| where TimeGenerated > ago(<lookback>)
| where EventID == 4720
| project TimeGenerated, Computer, Account, TargetUserName, Activity
| take 200`,spl:`index=windows sourcetype=WinEventLog:Security earliest=<earliest>
| search EventCode=4720
| stats count values(Target_User_Name) as created by ComputerName, Account_Name
| sort - count`,notes:"Any new local account on a server deserves a ticket reference."},{techniqueId:"T1098",title:"Privileged group membership changes",kql:`SecurityEvent
| where TimeGenerated > ago(<lookback>)
| where EventID in (4728, 4732, 4756)
| project TimeGenerated, Computer, Account, Activity, TargetUserName, MemberName
| take 200`,spl:`index=windows sourcetype=WinEventLog:Security earliest=<earliest>
| search EventCode IN (4728, 4732, 4756)
| stats count values(Member_Name) as members by ComputerName, Group_Name, Account_Name
| sort - count`,notes:"Domain Admins, Enterprise Admins and local Administrators are the groups that matter."},{techniqueId:"T1098.002",title:"Mailbox delegate permission added",kql:`OfficeActivity
| where TimeGenerated > ago(<lookback>)
| where Operation has_any ("Add-MailboxPermission", "Add-RecipientPermission")
| project TimeGenerated, UserId, Operation, OfficeObjectId, Parameters, ClientIP
| take 200`,spl:`index=o365 sourcetype=o365:audit earliest=<earliest>
| where match(Operation, "(?i)Add-(Mailbox|Recipient)Permission")
| stats count values(Parameters) as parameters by UserId, Operation
| sort - count`,notes:"Delegation is used to read mail without changing the password."},{techniqueId:"T1114.003",title:"Inbox forwarding rules created",kql:`OfficeActivity
| where TimeGenerated > ago(<lookback>)
| where Operation in ("New-InboxRule", "Set-InboxRule", "Set-Mailbox")
| where Parameters has_any ("ForwardTo", "ForwardingSmtpAddress", "RedirectTo")
| project TimeGenerated, UserId, Operation, Parameters, ClientIP
| take 200`,spl:`index=o365 sourcetype=o365:audit earliest=<earliest>
| where match(Operation, "(?i)(New-InboxRule|Set-InboxRule|Set-Mailbox)")
| where match(Parameters, "(?i)(ForwardTo|ForwardingSmtpAddress|RedirectTo)")
| stats count values(Parameters) as parameters by UserId, Operation, ClientIP
| sort - count`,notes:"External forwarding addresses are the usual exfiltration path for BEC."},{techniqueId:"T1562.001",title:"Security tooling disabled or tampered with",kql:`DeviceProcessEvents
| where Timestamp > ago(<lookback>)
| where ProcessCommandLine has_any ("Set-MpPreference", "DisableRealtimeMonitoring", "sc stop windefend", "sc config windefend", "taskkill /im", "net stop")
| where ProcessCommandLine has_any ("defender", "windefend", "sense", "csfalcon", "sophos", "sentinelone", "mdm")
| project Timestamp, DeviceName, AccountName, ProcessCommandLine, InitiatingProcessFileName
| take 200`,spl:`index=endpoint sourcetype=win:process earliest=<earliest>
| where match(command_line, "(?i)(set-mppreference|disablerealtimemonitoring|sc\\s+stop\\s+windefend|sc\\s+config\\s+windefend)")
| stats count values(command_line) as commands by host, user
| sort - count`,notes:"Tamper protection should block most of these; a success is a critical alert."},{techniqueId:"T1562.004",title:"Host firewall disabled or modified",kql:`DeviceProcessEvents
| where Timestamp > ago(<lookback>)
| where ProcessCommandLine has "advfirewall"
| where ProcessCommandLine has_any ("off", "disable", "allow", "add rule")
| project Timestamp, DeviceName, AccountName, ProcessCommandLine, InitiatingProcessFileName
| take 200`,spl:`index=endpoint sourcetype=win:process earliest=<earliest>
| where match(command_line, "(?i)netsh.*advfirewall.*(off|disable|add rule)")
| stats count values(command_line) as commands by host, user
| sort - count`,notes:"Disabling the firewall is often paired with opening a listener."},{techniqueId:"T1070.001",title:"Windows event logs cleared",kql:`DeviceProcessEvents
| where Timestamp > ago(<lookback>)
| where FileName in ("wevtutil.exe", "powershell.exe")
| where ProcessCommandLine has_any ("wevtutil cl", "Clear-EventLog", "Clear-WinEvent")
| project Timestamp, DeviceName, AccountName, ProcessCommandLine, InitiatingProcessFileName
| take 100`,spl:`index=windows sourcetype=WinEventLog:Security earliest=<earliest>
| search EventCode=1102
| stats count by ComputerName, Account_Name
| sort - count`,notes:"Event 1102 is the audit log itself recording the clear."},{techniqueId:"T1027",title:"Obfuscated command lines",kql:`DeviceProcessEvents
| where Timestamp > ago(<lookback>)
| where ProcessCommandLine has_any ("[char]", "-join", "FromBase64String", "replace(", "String.Join", "-bxor")
| project Timestamp, DeviceName, AccountName, ProcessCommandLine, InitiatingProcessFileName
| take 200`,spl:`index=endpoint sourcetype=win:process earliest=<earliest>
| where match(command_line, "(?i)(\\[char\\]|-join|frombase64string|string\\.join|-bxor)")
| stats count values(command_line) as commands by host, user
| sort - count`,notes:"Obfuscation is not automatically malicious, but it is always worth a look."},{techniqueId:"T1486",title:"Files renamed with ransomware extensions",kql:`DeviceFileEvents
| where Timestamp > ago(<lookback>)
| where ActionType == "FileRenamed"
| where FileName matches regex @"\\.(locked|encrypted|crypt|enc|lockbit|conti|blackcat|akira)$"
| summarize files = count(), devices = dcount(DeviceName) by DeviceName, FolderPath
| order by files desc
| take 100`,spl:`index=endpoint sourcetype=win:sysmon earliest=<earliest>
| search EventCode=11
| where match(TargetFilename, "(?i)\\.(locked|encrypted|crypt|enc|lockbit|conti|blackcat|akira)$")
| stats count by host, TargetFilename
| sort - count`,notes:"Volume and extension spread across a host is the fastest ransomware signal."},{techniqueId:"T1490",title:"Shadow copies and recovery disabled",kql:`DeviceProcessEvents
| where Timestamp > ago(<lookback>)
| where ProcessCommandLine has_any ("vssadmin delete shadows", "wbadmin delete catalog", "bcdedit /set", "recoveryenabled no", "Remove-Item * -Recurse -Force")
| project Timestamp, DeviceName, AccountName, ProcessCommandLine, InitiatingProcessFileName
| take 100`,spl:`index=endpoint sourcetype=win:process earliest=<earliest>
| where match(command_line, "(?i)(vssadmin.*delete.*shadows|wbadmin.*delete.*catalog|bcdedit.*(recoveryenabled|safeboot))")
| stats count values(command_line) as commands by host, user
| sort - count`,notes:"Deleting recovery is a pre-encryption step; treat it as an incident trigger."},{techniqueId:"T1489",title:"Security and backup services stopped",kql:`DeviceProcessEvents
| where Timestamp > ago(<lookback>)
| where FileName in ("net.exe", "net1.exe", "sc.exe", "powershell.exe")
| where ProcessCommandLine has_any ("stop", "Stop-Service", "disabled")
| where ProcessCommandLine has_any ("defender", "windefend", "veeam", "backup", "sql", "mssql", "sophos", "sentinelone")
| project Timestamp, DeviceName, AccountName, ProcessCommandLine, InitiatingProcessFileName
| take 200`,spl:`index=windows sourcetype=WinEventLog:System earliest=<earliest>
| search EventCode=7036
| where match(Message, "(?i)(stopped|disabled)")
| stats count by host, Service_Name
| sort - count`,notes:"Stopping backup and database services buys the attacker time before encryption."},{techniqueId:"T1485",title:"Mass file deletion on a host",kql:`DeviceFileEvents
| where Timestamp > ago(<lookback>)
| where ActionType == "FileDeleted"
| summarize deleted = count(), folders = dcount(FolderPath) by DeviceName, bin(Timestamp, 10m)
| where deleted >= 500 or folders >= 25
| order by deleted desc
| take 100`,spl:`index=endpoint sourcetype=win:sysmon earliest=<earliest>
| search EventCode=23
| bucket _time span=10m
| stats count dc(file_path) as folders by host, _time
| where count >= 500 OR folders >= 25
| sort - count`,notes:"Normal cleanup is slow and scattered; wipers delete in bulk from one parent process."},{techniqueId:"T1567.002",title:"Large uploads to cloud storage",kql:`DeviceNetworkEvents
| where Timestamp > ago(<lookback>)
| where RemoteUrl has_any ("dropbox.com", "drive.google.com", "onedrive.live.com", "mega.nz", "wetransfer.com", "box.com")
| summarize sentMB = sum(SentBytes) / 1048576.0 by DeviceName, RemoteUrl, InitiatingProcessFileName
| where sentMB >= 50
| order by sentMB desc
| take 100`,spl:`index=proxy sourcetype=bluecoat:proxysg:access earliest=<earliest>
| where match(dest, "(?i)(dropbox\\.com|drive\\.google\\.com|onedrive\\.live\\.com|mega\\.nz|wetransfer\\.com|box\\.com)")
| stats sum(bytes_out) as bytes_out by src, dest, url
| eval mb=round(bytes_out/1048576,1)
| where mb >= 50
| sort - mb`,notes:"Combine with a data-classification alert; 50 MB is a starting threshold."},{techniqueId:"T1074.001",title:"Local staging directory with many files",kql:`DeviceFileEvents
| where Timestamp > ago(<lookback>)
| where ActionType == "FileCreated"
| summarize files = count(), extensions = dcount(FileName) by DeviceName, FolderPath, bin(Timestamp, 30m)
| where files >= 200
| order by files desc
| take 100`,spl:`index=endpoint sourcetype=win:sysmon earliest=<earliest>
| search EventCode=11
| bucket _time span=30m
| stats count values(TargetFilename) as files by host, file_path, _time
| where count >= 200
| sort - count`,notes:"Staging often uses a temp or public folder before archiving."},{techniqueId:"T1560.001",title:"Archiving utilities compressing user data",kql:`DeviceProcessEvents
| where Timestamp > ago(<lookback>)
| where FileName in ("rar.exe", "winrar.exe", "7z.exe", "7za.exe", "makecab.exe", "tar.exe")
| where ProcessCommandLine has_any (" a ", " -a", "/a", " u ", " -r", "-cf")
| project Timestamp, DeviceName, AccountName, FileName, ProcessCommandLine, InitiatingProcessFileName
| take 200`,spl:`index=endpoint sourcetype=win:process earliest=<earliest>
| where match(process_name, "(?i)(rar|winrar|7z|7za|makecab|tar)\\.exe$")
| where match(command_line, "(?i)(\\s-a\\s|\\sa\\s|\\su\\s|-cf|/a)")
| stats count values(command_line) as commands by host, user
| sort - count`,notes:"Archives in temp or user folders before upload are a common exfil pattern."},{techniqueId:"T1087.002",title:"Domain account and group enumeration",kql:`DeviceProcessEvents
| where Timestamp > ago(<lookback>)
| where FileName in ("net.exe", "net1.exe", "dsquery.exe", "nltest.exe", "adfind.exe")
| where ProcessCommandLine has_any ("user /domain", "group /domain", "domain_trusts", "dsquery user", "dsquery group")
| project Timestamp, DeviceName, AccountName, ProcessCommandLine, InitiatingProcessFileName
| take 200`,spl:`index=endpoint sourcetype=win:process earliest=<earliest>
| where match(command_line, "(?i)(net1?\\s+(user|group)\\s+/domain|dsquery\\s+(user|group)|nltest\\s+/domain_trusts|adfind)")
| stats count values(command_line) as commands by host, user
| sort - count`,notes:"Enumeration immediately before lateral movement is the pattern to look for."},{techniqueId:"T1046",title:"Internal network scanning tools",kql:`DeviceProcessEvents
| where Timestamp > ago(<lookback>)
| where FileName in ("nmap.exe", "masscan.exe", "advanced_ip_scanner.exe", "netscan.exe", "softperfect.exe", "ping.exe", "arp.exe")
| where ProcessCommandLine has_any ("-sS", "-sV", "-p-", "/scan", "192.168.", "10.", "172.16.")
| project Timestamp, DeviceName, AccountName, FileName, ProcessCommandLine
| take 200`,spl:`index=endpoint sourcetype=win:process earliest=<earliest>
| where match(process_name, "(?i)(nmap|masscan|advanced_ip_scanner|netscan|softperfect)\\.exe$")
| stats count values(command_line) as commands by host, user
| sort - count`,notes:"Port scanners on user workstations are rarely legitimate."},{techniqueId:"T1018",title:"Remote system and share discovery",kql:`DeviceProcessEvents
| where Timestamp > ago(<lookback>)
| where FileName in ("net.exe", "net1.exe", "netview.exe", "powershell.exe")
| where ProcessCommandLine has_any ("net view", "net share", "Get-ADComputer", "Get-SmbShare", "Test-Connection -ComputerName")
| project Timestamp, DeviceName, AccountName, ProcessCommandLine, InitiatingProcessFileName
| take 200`,spl:`index=endpoint sourcetype=win:process earliest=<earliest>
| where match(command_line, "(?i)(net1?\\s+(view|share)|get-adcomputer|get-smbshare|test-connection)")
| stats count values(command_line) as commands by host, user
| sort - count`,notes:"Share discovery precedes collection and lateral movement."},{techniqueId:"T1548.002",title:"User Account Control bypass tools",kql:`DeviceProcessEvents
| where Timestamp > ago(<lookback>)
| where ProcessCommandLine has_any ("fodhelper", "computerdefaults", "eventvwr", "sdclt", "cmstp", "UACME", "autoElevate")
| project Timestamp, DeviceName, AccountName, ProcessCommandLine, InitiatingProcessFileName
| take 200`,spl:`index=endpoint sourcetype=win:process earliest=<earliest>
| where match(command_line, "(?i)(fodhelper|computerdefaults|eventvwr|sdclt|cmstp|uacme|autoelevate)")
| stats count values(command_line) as commands by host, user
| sort - count`,notes:"These binaries auto-elevate and are abused to bypass UAC without a prompt."},{techniqueId:"T1558.003",title:"Kerberoasting service ticket requests",kql:`SecurityEvent
| where TimeGenerated > ago(<lookback>)
| where EventID == 4769
| where TicketEncryptionType == "0x17"
| summarize requests = count(), accounts = dcount(TargetUserName) by Account, IpAddress
| where requests >= 5
| order by requests desc
| take 100`,spl:`index=windows sourcetype=WinEventLog:Security earliest=<earliest>
| search EventCode=4769 Ticket_Encryption_Type=0x17
| stats count dc(Target_User_Name) as accounts by Account_Name, Source_Network_Address
| where count >= 5
| sort - count`,notes:"RC4 service tickets for many SPNs in a short window indicate Kerberoasting."},{techniqueId:"T1552.001",title:"Credential files opened or copied",kql:`DeviceFileEvents
| where Timestamp > ago(<lookback>)
| where FileName in ("unattend.xml", "sysprep.xml", "web.config", ".env", "id_rsa", "id_dsa", "credentials.txt", "passwords.txt", "secrets.yml")
| project Timestamp, DeviceName, AccountName, FileName, FolderPath, ActionType
| take 200`,spl:`index=endpoint sourcetype=win:sysmon earliest=<earliest>
| search EventCode=11 OR EventCode=1
| where match(TargetFilename, "(?i)(unattend\\.xml|web\\.config|\\.env$|id_rsa|id_dsa|credentials\\.txt|passwords\\.txt|secrets\\.yml)")
| stats count by host, TargetFilename, User
| sort - count`,notes:"Unattended install files and application configs often contain plaintext passwords."}],f=[...D,...C],A=new Map(f.map(e=>[e.techniqueId,e])),F=f.length,E=["7d","30d","90d"];function k(e){return e.replace(/[\u0000-\u001f]/g,"").trim().slice(0,2048)}function I(e){return`"${k(e).replace(/\\/g,"\\\\").replace(/"/g,'\\"')}"`}function P(e){return`@"${k(e).replace(/"/g,'""')}"`}function p(e){return`"${k(e).replace(/\\/g,"\\\\").replace(/"/g,'\\"')}"`}function y(e,t=!1){return e.map(a=>t?P(a):I(a)).join(", ")}function v(e,t){return`(${t.map(a=>`${e}=${p(a)}`).join(" OR ")})`}function g(e,t){const a=[];for(let i=0;i<e.length;i+=t)a.push(e.slice(i,i+t));return a}function T(e,t){return e.replaceAll("<lookback>",t).replaceAll("<earliest>",`-${t}`)}function j(e,t,a,i){const n=e.map(I).join(", "),c=e.map(m=>`(src_ip=${p(m)} OR dest_ip=${p(m)})`).join(" OR ");return{id:`ioc-ip-${a}`,title:`Network connections to selected IPs${i>1?` (${a}/${i})`:""}`,kql:`DeviceNetworkEvents
| where Timestamp > ago(${t})
| where RemoteIP in (${n})
| project Timestamp, DeviceName, ActionType, RemoteIP, RemotePort, RemoteUrl, InitiatingProcessFileName
| take 500`,spl:`index=* earliest=-${t} (${c})
| stats count values(src_ip) as sources values(dest_ip) as destinations by host
| sort - count`,source:"ioc",iocIds:[],notes:"One row per host that spoke to a listed address; pivot on RemotePort and process."}}function L(e,t,a,i){const n=y(e),c=e.map(m=>`(dest=${p(m)} OR url=${p(`*${m}*`)})`).join(" OR ");return[{id:`ioc-domain-network-${a}`,title:`HTTP traffic to selected domains${i>1?` (${a}/${i})`:""}`,kql:`DeviceNetworkEvents
| where Timestamp > ago(${t})
| where RemoteUrl has_any (${n})
| project Timestamp, DeviceName, RemoteIP, RemotePort, RemoteUrl, InitiatingProcessFileName
| take 500`,spl:`index=proxy sourcetype=* earliest=-${t} (${c})
| stats count values(user) as users values(url) as urls by dest
| sort - count`,source:"ioc",notes:"Proxy and firewall logs will show the host if endpoint telemetry is missing."},{id:`ioc-domain-dns-${a}`,title:`DNS lookups for selected domains${i>1?` (${a}/${i})`:""}`,kql:`DnsEvents
| where TimeGenerated > ago(${t})
| where Name in (${n})
| project TimeGenerated, Computer, Name, QueryType, Result, ClientIP
| take 500`,spl:`index=dns sourcetype=dns:* earliest=-${t} ${v("query",e)}
| stats count values(src) as clients by query
| sort - count`,source:"ioc",notes:"DNS lookups catch attempts that never completed a TCP connection."}]}function R(e,t,a,i){const n=y(e);return{id:`ioc-url-${a}`,title:`Requests to selected URLs${i>1?` (${a}/${i})`:""}`,kql:`DeviceNetworkEvents
| where Timestamp > ago(${t})
| where RemoteUrl in (${n})
| project Timestamp, DeviceName, RemoteIP, RemotePort, RemoteUrl, InitiatingProcessFileName
| take 500`,spl:`index=proxy sourcetype=* earliest=-${t} (${e.map(c=>`url=${p(c)}`).join(" OR ")})
| stats count values(user) as users by url, dest
| sort - count`,source:"ioc",notes:"Exact URL matching avoids dragging in the whole hosting domain."}}function $(e,t,a,i){const n=y(e);return{id:`ioc-email-${a}`,title:`Mail from selected senders${i>1?` (${a}/${i})`:""}`,kql:`EmailEvents
| where Timestamp > ago(${t})
| where SenderFromAddress in (${n})
| project Timestamp, SenderFromAddress, RecipientEmailAddress, Subject, DeliveryAction, ThreatTypes, NetworkMessageId
| take 500`,spl:`index=email sourcetype=* earliest=-${t} ${v("sender",e)}
| stats count values(recipient) as recipients values(subject) as subjects by sender
| sort - count`,source:"ioc",notes:"Use the message IDs to pull the full delivery chain and any clicked links."}}function S(e,t,a,i,n){const c=e==="md5"?"MD5":e==="sha1"?"SHA1":"SHA256",m=y(t),u=e==="md5"?`DeviceProcessEvents
| where Timestamp > ago(${a})
| where MD5 in (${m})
| project Timestamp, DeviceName, AccountName, FileName, FolderPath, MD5, ProcessCommandLine, InitiatingProcessFileName
| take 500`:`DeviceFileEvents
| where Timestamp > ago(${a})
| where ${c} in (${m})
| project Timestamp, DeviceName, ActionType, FileName, FolderPath, ${c}, InitiatingProcessFileName
| take 500`;return{id:`ioc-${e}-${i}`,title:`${e.toUpperCase()} hashes in file and process telemetry${n>1?` (${i}/${n})`:""}`,kql:u,spl:`index=endpoint sourcetype=win:sysmon earliest=-${a} ${v("file_hash",t)}
| stats count values(file_name) as files values(file_path) as paths by host
| sort - count`,source:"ioc",notes:"Hash hunting is the most reliable IOC pivot; it survives renames and infrastructure changes."}}function O(e,t,a,i){const n=y(e);return{id:`ioc-filename-${a}`,title:`Processes and files with selected names${i>1?` (${a}/${i})`:""}`,kql:`DeviceProcessEvents
| where Timestamp > ago(${t})
| where FileName in (${n})
| project Timestamp, DeviceName, AccountName, FileName, FolderPath, ProcessCommandLine, InitiatingProcessFileName
| take 500`,spl:`index=endpoint sourcetype=win:process earliest=-${t} (${e.map(c=>`process_name=${p(c)} OR file_name=${p(c)}`).join(" OR ")})
| stats count values(command_line) as commands by host, process_name
| sort - count`,source:"ioc",notes:"File names are weak indicators; pair them with the hash or parent process."}}function U(e,t,a,i){const n=e.map(P).join(", ");return{id:`ioc-registry-${a}`,title:`Registry keys touched${i>1?` (${a}/${i})`:""}`,kql:`DeviceRegistryEvents
| where Timestamp > ago(${t})
| where RegistryKey has_any (${n})
| project Timestamp, DeviceName, ActionType, RegistryKey, RegistryValueName, RegistryValueData, InitiatingProcessFileName
| take 500`,spl:`index=endpoint sourcetype=win:sysmon earliest=-${t} ${v("registry_path",e)}
| stats count values(registry_value_name) as values by host, registry_path
| sort - count`,source:"ioc",notes:"Registry keys are case-insensitive; match on the full path where possible."}}function M(e,t,a=40){const i=e.slice(0,400),n=new Map;for(const r of i){const d=n.get(r.type)??[];d.push(r),n.set(r.type,d)}const c=[],m=[...n.get("ipv4")??[],...n.get("ipv6")??[]].map(r=>r.value);g(m,a).forEach((r,d,l)=>{r.length>0&&c.push(j(r,t,d+1,l.length))});for(const r of["domain","url","email"]){const d=(n.get(r)??[]).map(l=>l.value);g(d,a).forEach((l,h,w)=>{l.length!==0&&(r==="domain"&&c.push(...L(l,t,h+1,w.length)),r==="url"&&c.push(R(l,t,h+1,w.length)),r==="email"&&c.push($(l,t,h+1,w.length)))})}for(const r of["md5","sha1","sha256"]){const d=(n.get(r)??[]).map(l=>l.value);g(d,a).forEach((l,h,w)=>{l.length>0&&c.push(S(r,l,t,h+1,w.length))})}const u=(n.get("filename")??[]).map(r=>r.value);g(u,a).forEach((r,d,l)=>{r.length>0&&c.push(O(r,t,d+1,l.length))});const o=(n.get("registry")??[]).map(r=>r.value);return g(o,a).forEach((r,d,l)=>{r.length>0&&c.push(U(r,t,d+1,l.length))}),c}function z(e,t){const a=[],i=new Set;for(const n of e){if(i.has(n.id))continue;const c=A.get(n.id);c&&(i.add(n.id),a.push({id:`technique-${c.techniqueId}`,title:`${c.techniqueId} ${n.name} — ${c.title}`,kql:T(c.kql,t),spl:T(c.spl,t),source:"technique",techniqueId:c.techniqueId,notes:c.notes}))}return a}function Q(e,t,a){return{iocQueries:M(e,a),techniqueQueries:z(t,a)}}function W(e,t){return`// ${e.title}
${t==="KQL"?e.kql:e.spl}`}function B(e,t,a){const i=e.map(n=>W(n,t)).join(`

`);return`// ${a}

${i}
`}function H({w:e}){const[t,a]=x.useState("KQL"),i=e.digest,n=x.useMemo(()=>i?Q(e.selectedIocs,i.techniques,e.lookback):{iocQueries:[],techniqueQueries:[]},[i,e.selectedIocs,e.lookback]),c=[...n.iocQueries,...n.techniqueQueries],m=B(c,t,`${i?i.title:"Hunt pack"} — ${t} — lookback ${e.lookback}`);if(!i)return s.jsxs("section",{className:"card","aria-labelledby":"hunt-heading",children:[s.jsx("h2",{id:"hunt-heading",className:"card-title",children:"Hunt pack"}),s.jsx(N,{title:"Analyse an advisory first",hint:"The hunt pack needs extracted indicators and techniques. Paste an advisory on the Read screen or load a sample.",children:s.jsx("button",{type:"button",className:"btn btn-primary",onClick:()=>e.setTab("read"),children:"Go to Read"})})]});const u=i.techniques.filter(o=>!n.techniqueQueries.some(r=>r.techniqueId===o.id));return s.jsx("div",{className:"space-y-6",children:s.jsxs("section",{className:"card space-y-4","aria-labelledby":"hunt-heading",children:[s.jsxs("div",{className:"flex flex-wrap items-start justify-between gap-3",children:[s.jsxs("div",{children:[s.jsx("h2",{id:"hunt-heading",className:"text-lg font-semibold",children:"Hunt pack"}),s.jsxs("p",{className:"text-xs text-muted",children:[n.iocQueries.length," indicator queries · ",n.techniqueQueries.length," technique hunts ·"," ",F," techniques in the bundled library"]})]}),s.jsxs("div",{className:"flex flex-wrap items-center gap-2",children:[s.jsx("label",{htmlFor:"lookback",className:"text-xs text-muted",children:"Lookback"}),s.jsx("select",{id:"lookback",className:"select w-auto",value:e.lookback,onChange:o=>e.setLookback(o.target.value),children:E.map(o=>s.jsx("option",{value:o,children:o==="7d"?"7 days":o==="30d"?"30 days":"90 days"},o))}),s.jsx("div",{role:"group","aria-label":"Query language",className:"flex items-center gap-1",children:["KQL","SPL"].map(o=>s.jsx("button",{type:"button","aria-pressed":t===o,className:t===o?"btn btn-primary text-xs":"btn text-xs",onClick:()=>a(o),children:o},o))}),s.jsx(b,{text:m,label:"Copy all",className:"btn text-xs",onCopied:o=>e.notify(o?`All ${t} queries copied.`:"Copy failed.",o?"ok":"warn")})]})]}),s.jsxs("p",{className:"rounded-lg border border-line bg-bg p-2 text-xs text-muted",children:["Indicators in queries are real, not defanged. Selected for this pack: ",e.selectedIocs.length," of"," ",i.iocs.length,"."," ",s.jsx("button",{type:"button",className:"text-accent underline",onClick:e.selectAllIocs,children:"Select all indicators"})," ","· ",s.jsx("button",{type:"button",className:"text-accent underline",onClick:()=>e.setTab("read"),children:"manage selection"})]}),n.iocQueries.length===0?s.jsx("p",{className:"rounded-lg border border-line bg-surface-2 p-2 text-xs text-muted",children:"No indicators are selected, so only technique hunts are shown. Use “Select all indicators” above or pick indicators on the Read screen."}):null,c.length===0?s.jsx(N,{title:"Nothing to hunt yet",hint:"Select at least one indicator on the Read screen, or analyse an advisory that mentions a technique in the hunt library."}):s.jsxs("div",{className:"space-y-4",children:[n.iocQueries.length>0?s.jsxs("div",{children:[s.jsxs("h3",{className:"mb-2 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-muted",children:[s.jsx(q,{size:14,"aria-hidden":"true"})," Indicator queries"]}),s.jsx("div",{className:"space-y-3",children:n.iocQueries.map(o=>s.jsxs("article",{className:"rounded-lg border border-line bg-bg",children:[s.jsxs("header",{className:"flex flex-wrap items-center gap-2 border-b border-line bg-surface-2 px-3 py-2",children:[s.jsx("h4",{className:"text-sm font-medium",children:o.title}),s.jsx("span",{className:"ml-auto",children:s.jsx(b,{text:t==="KQL"?o.kql:o.spl,label:"Copy",className:"btn btn-ghost text-xs",onCopied:r=>e.notify(r?"Query copied.":"Copy failed.",r?"ok":"warn")})})]}),s.jsxs("div",{className:"p-3",children:[s.jsx("pre",{className:"codeblock max-h-80",children:t==="KQL"?o.kql:o.spl}),o.notes?s.jsx("p",{className:"mt-2 text-xs text-muted",children:o.notes}):null]})]},o.id))})]}):null,n.techniqueQueries.length>0?s.jsxs("div",{children:[s.jsx("h3",{className:"mb-2 text-sm font-semibold uppercase tracking-wide text-muted",children:"Technique hunts"}),s.jsx("div",{className:"space-y-3",children:n.techniqueQueries.map(o=>s.jsxs("article",{className:"rounded-lg border border-line bg-bg",children:[s.jsxs("header",{className:"flex flex-wrap items-center gap-2 border-b border-line bg-surface-2 px-3 py-2",children:[s.jsx("h4",{className:"text-sm font-medium",children:o.title}),s.jsxs("a",{href:`https://attack.mitre.org/techniques/${(o.techniqueId??"").replace(".","/")}/`,target:"_blank",rel:"noopener noreferrer",className:"text-xs","aria-label":`${o.techniqueId} on ATT&CK (opens in a new tab)`,children:["ATT&CK ",s.jsx(_,{size:10,className:"inline","aria-hidden":"true"})]}),s.jsx("span",{className:"ml-auto",children:s.jsx(b,{text:t==="KQL"?o.kql:o.spl,label:"Copy",className:"btn btn-ghost text-xs",onCopied:r=>e.notify(r?"Query copied.":"Copy failed.",r?"ok":"warn")})})]}),s.jsxs("div",{className:"p-3",children:[s.jsx("pre",{className:"codeblock max-h-96",children:t==="KQL"?o.kql:o.spl}),o.notes?s.jsx("p",{className:"mt-2 text-xs text-muted",children:o.notes}):null]})]},o.id))})]}):null]}),u.length>0?s.jsxs("p",{className:"text-xs text-muted",children:[u.length," detected technique",u.length===1?" has":"s have"," no bundled hunt:"," ",u.map(o=>o.id).join(", "),"."]}):null]})})}export{H as HuntScreen};
