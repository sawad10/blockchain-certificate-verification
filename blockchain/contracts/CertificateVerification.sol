// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract CertificateVerification {
    struct Certificate {
        bytes32 certificateHash;
        string studentName;
        string courseName;
        uint256 issueDate;
        address issuer;
        bool exists;
    }

    mapping(bytes32 => Certificate) public certificates;
    mapping(address => bytes32[]) public issuerCertificates;
    
    event CertificateIssued(
        bytes32 indexed certificateHash,
        string studentName,
        string courseName,
        uint256 issueDate,
        address indexed issuer
    );

    function issueCertificate(
        bytes32 _certificateHash,
        string memory _studentName,
        string memory _courseName,
        uint256 _issueDate
    ) public {
        require(!certificates[_certificateHash].exists, "Certificate already exists");
        
        certificates[_certificateHash] = Certificate({
            certificateHash: _certificateHash,
            studentName: _studentName,
            courseName: _courseName,
            issueDate: _issueDate,
            issuer: msg.sender,
            exists: true
        });

        issuerCertificates[msg.sender].push(_certificateHash);

        emit CertificateIssued(
            _certificateHash,
            _studentName,
            _courseName,
            _issueDate,
            msg.sender
        );
    }

    function verifyCertificate(bytes32 _certificateHash) 
        public 
        view 
        returns (
            bool exists,
            string memory studentName,
            string memory courseName,
            uint256 issueDate,
            address issuer
        ) 
    {
        Certificate memory cert = certificates[_certificateHash];
        return (
            cert.exists,
            cert.studentName,
            cert.courseName,
            cert.issueDate,
            cert.issuer
        );
    }

    function getCertificatesByIssuer(address _issuer) 
        public 
        view 
        returns (bytes32[] memory) 
    {
        return issuerCertificates[_issuer];
    }
}
