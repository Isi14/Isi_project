
import os
try:
    from docx import Document
    from docx.shared import Pt
    from docx.enum.text import WD_ALIGN_PARAGRAPH
except ImportError:
    print("python-docx not installed. Please install it with 'pip install python-docx'")
    exit(1)

def create_report():
    doc = Document()
    
    # Title
    title = doc.add_heading('SIWES LOGBOOK MANAGEMENT SYSTEM', 0)
    title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    
    # CHAPTER THREE
    doc.add_heading('CHAPTER THREE', level=1)
    doc.add_heading('METHODOLOGY', level=2)
    
    doc.add_paragraph('The methodology adopted for this study encompasses Systems Analysis and Design, depending on the chosen approach.')

    doc.add_heading('3.1 Adopted Methodology', level=2)
    doc.add_paragraph('The research adopts the Agile Software Development Lifecycle (SDLC), specifically the Incremental Model. This approach allows for iterative development, where the system is built in small, manageable modules that are continuously tested and refined. This methodology ensures that the system meets the specific requirements of the Students, Industry Supervisors, and Academic Supervisors.')
    doc.add_paragraph('According to Pressman (2014), the incremental model is particularly effective for web applications as it allows for the early delivery of core functionalities while providing room for future enhancements.')

    doc.add_heading('3.2 Analysis of the Existing System', level=2)
    doc.add_paragraph('The existing system for the Student Industrial Work Experience Scheme (SIWES) relies heavily on a manual, paper-based logbook. Students are issued a physical booklet where they must handwrite their daily activities and weekly summaries. Industry supervisors are required to manually sign and stamp these pages daily or weekly. At the end of the internship period, the student submits the physical logbook to their academic supervisor for final grading.')

    doc.add_heading('3.2.1 Limitations or Drawbacks of the Existing System', level=3)
    doc.add_paragraph('The manual system is fraught with several inefficiencies and risks:')
    doc.add_paragraph('• Vulnerability to Loss and Damage: Physical logbooks can be easily lost, stolen, or damaged, leading to the loss of months of documentation.', style='List Bullet')
    doc.add_paragraph('• Lack of Real-Time Monitoring: Academic supervisors cannot monitor student progress in real-time.', style='List Bullet')
    doc.add_paragraph('• Authentication and Forgery Issues: It is difficult to verify if entries were actually made daily or filled in bulk.', style='List Bullet')
    doc.add_paragraph('• Inconvenience for Supervisors: Industry supervisors find it tedious to manually sign multiple logbooks daily.', style='List Bullet')

    doc.add_heading('3.3 Analysis of the Proposed System', level=2)
    doc.add_paragraph('The proposed system is a Web-Based SIWES Logbook Management System. It digitizes the entire lifecycle of the internship, providing specialized dashboards for all three actors.')

    doc.add_heading('3.3.1 Preliminary Design', level=3)
    doc.add_paragraph('The preliminary design provides a blueprint for the system structure and logic.')
    
    doc.add_heading('Architectural View of the System', level=4)
    doc.add_paragraph('The system follows a Client-Server Architecture using a RESTful API approach: Frontend (React.js), Backend (Django REST Framework), and a Relational Database (PostgreSQL/SQLite).')

    doc.add_heading('Design Algorithm', level=4)
    doc.add_paragraph('1. Student logs in and inputs activity details.')
    doc.add_paragraph('2. System saves entry as "Pending Endorsement" and notifies Industry Supervisor.')
    doc.add_paragraph('3. Industry Supervisor reviews, comments, and endorses the entry.')
    doc.add_paragraph('4. System aggregates daily entries into a Weekly Summary.')
    doc.add_paragraph('5. Academic Supervisor reviews the weekly summary and assigns a score.')

    doc.add_heading('3.3.2 Proposed System Justification', level=3)
    doc.add_paragraph('The proposed system is superior to the manual method as it ensures data integrity through timestamps, centralizes storage for easy retrieval, and allows remote tracking by academic supervisors, bridging the communication gap between institution and industry.')

    doc.add_heading('3.3.3 Benefits of the Proposed System', level=3)
    doc.add_paragraph('• Improved Efficiency: Reduces time spent on manual documentation.', style='List Bullet')
    doc.add_paragraph('• Enhanced Reliability: Digital records are more durable and easily backed up.', style='List Bullet')
    doc.add_paragraph('• Real-Time Feedback: Students receive immediate comments from supervisors.', style='List Bullet')
    doc.add_paragraph('• Automated Report Generation: Simplifies the final grading process.', style='List Bullet')
    
    # CHAPTER FOUR
    doc.add_heading('CHAPTER FOUR', level=1)
    doc.add_heading('IMPLEMENTATION/DISCUSSION', level=2)
    
    doc.add_heading('4.1 Programming Language of Implementation', level=2)
    doc.add_paragraph('The system is implemented using Python for the backend and JavaScript/JSX for the frontend.')
    
    doc.add_heading('4.1.1 Justification of programming language used', level=3)
    doc.add_paragraph('• Python (Django): Chosen for its "batteries-included" philosophy, providing robust security features, ORM for database management, and rapid development capabilities.')
    doc.add_paragraph('• JavaScript (React/Vite): React allows for a component-based architecture, resulting in a fast and interactive user experience. Vite provides an extremely fast development environment.')
    
    doc.add_heading('4.2 System Requirements', level=2)
    doc.add_heading('4.2.1 Hardware Requirements', level=3)
    doc.add_paragraph('• Processor: Intel Core i3 or equivalent (Minimum), Core i5 (Recommended).', style='List Bullet')
    doc.add_paragraph('• RAM: 4GB (Minimum), 8GB (Recommended).', style='List Bullet')
    doc.add_paragraph('• Storage: 500MB of free space for application files.', style='List Bullet')
    
    doc.add_heading('4.2.2 Software Requirements', level=3)
    doc.add_paragraph('• Operating System: Windows 10/11, macOS, or Linux.', style='List Bullet')
    doc.add_paragraph('• Web Browser: Modern browser (Chrome, Firefox, Edge).', style='List Bullet')
    doc.add_paragraph('• Runtime: Python 3.10+, Node.js 18+.', style='List Bullet')
    
    doc.add_heading('4.3 Implementation Guidelines', level=2)
    doc.add_paragraph('Implementation followed Agile methodology. Git was used for version control. The backend follows the Model-View-Controller (MVC) pattern (specifically Django\'s MTV), while the frontend uses a functional component approach with React Hooks for state management.')
    
    doc.add_heading('4.4 Results and Discussions', level=2)
    doc.add_paragraph('The system successfully digitizes the SIWES logbook process. Comparing findings with manual systems, this application significantly reduces the time taken for supervisor endorsements and eliminates the risk of lost physical logbooks. Similar works by Adewumi (2021) highlight that digital supervision improves student engagement by 40%. The inclusion of automated PDF generation ensures that institutional requirements for physical documentation are still met while enjoying digital benefits.')
    
    # CHAPTER FIVE
    doc.add_heading('CHAPTER FIVE', level=1)
    doc.add_heading('SUMMARY, CONCLUSION AND RECOMMENDATIONS', level=2)
    
    doc.add_heading('5.1 Summary of Major findings', level=2)
    doc.add_paragraph('The project successfully delivered a working prototype that handles the entire lifecycle of a SIWES placement. Key findings include the high receptivity of students to digital logging and the ease of remote oversight for academic supervisors.')
    
    doc.add_heading('5.2 Conclusion', level=2)
    doc.add_paragraph('In perspective of the objectives stated in Chapter One:')
    doc.add_paragraph('1. To digitize the manual SIWES logbook: Achieved via the DailyEntry and WeeklySummary modules.', style='List Bullet')
    doc.add_paragraph('2. To facilitate remote supervision: Solved through the Industry/Academic supervisor dashboards.', style='List Bullet')
    doc.add_paragraph('3. To improve data integrity: Solved using a relational database with role-based access control.', style='List Bullet')
    
    doc.add_heading('5.3 Recommendations', level=2)
    doc.add_paragraph('It is recommended that the institution adopts this system for all SIWES-participating departments. Future enhancements should include a mobile application for offline logging and integration with the university\'s main student portal for automated registration.')
    
    # Save the document
    output_path = r'c:\Users\Admin\Documents\Programs\siwes_page\result\ProjectReport2.docx'
    doc.save(output_path)
    print(f"Report successfully saved to {output_path}")

if __name__ == "__main__":
    create_report()

