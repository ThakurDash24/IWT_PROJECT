
<%@page contentType="text/html" pageEncoding="UTF-8"%>
<%@page import ="java.sql.*" %>
<!DOCTYPE html>
<html>
    <head>
        <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
        <title>JSP Page</title>
    </head>
    <body>
       
<%
try{
        String username = request.getParameter("userid");   
        String password = request.getParameter("userpass");
        Class.forName("com.mysql.jdbc.Driver");
        Connection con = DriverManager.getConnection("jdbc:mysql://localhost:3306/login_db?useSSL=false","root","");
        
        PreparedStatement ps=con.prepareStatement("insert into login_table values(?,?)");
            ps.setString(1,username);
            ps.setString(2,password);
            int x=ps.executeUpdate();
            if(x>0)
            {
                out.println("data inserted successfully");
            }
}
catch(Exception e){       
                out.println("Something went wrong !! Please try again");       
}      
%>
    </body>
</html>